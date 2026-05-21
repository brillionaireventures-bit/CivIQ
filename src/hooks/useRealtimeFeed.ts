import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

type Status = "connecting" | "connected" | "reconnecting" | "polling";

interface Options {
  table: string;
  orderBy: string; // column name, desc
  limit?: number;
  cacheKey: string;
  filter?: string; // optional postgres filter for subscription
}

interface Row { id: string; [k: string]: any }

const CACHE_TTL_MS = 5 * 60 * 1000;
const BACKOFF = [1000, 2000, 4000, 8000, 16000, 30000];
const POLL_MS = 90_000;

function readCache<T>(key: string): T[] | null {
  try {
    const raw = localStorage.getItem(`civiq:cache:${key}`);
    if (!raw) return null;
    const { ts, items } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL_MS) return null;
    return items as T[];
  } catch { return null; }
}

function writeCache<T>(key: string, items: T[]) {
  try {
    localStorage.setItem(`civiq:cache:${key}`, JSON.stringify({ ts: Date.now(), items }));
  } catch {}
}

export function useRealtimeFeed<T extends Row>({ table, orderBy, limit = 50, cacheKey, filter }: Options) {
  const [items, setItems] = useState<T[]>(() => readCache<T>(cacheKey) ?? []);
  const [pending, setPending] = useState<T[]>([]);
  const [status, setStatus] = useState<Status>("connecting");

  const channelRef = useRef<RealtimeChannel | null>(null);
  const pollRef = useRef<number | null>(null);
  const backoffIdx = useRef(0);
  const reconnectTimer = useRef<number | null>(null);
  const newestRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    const { data, error } = await (supabase as any)
      .from(table).select("*").order(orderBy, { ascending: false }).limit(limit);
    if (error || !data) return;
    setItems(data as T[]);
    newestRef.current = (data[0] as any)?.[orderBy] ?? null;
    writeCache(cacheKey, data);
  }, [table, orderBy, limit, cacheKey]);

  const pollOnce = useCallback(async () => {
    if (!newestRef.current) { refresh(); return; }
    const { data } = await (supabase as any)
      .from(table).select("*").order(orderBy, { ascending: false }).gt(orderBy, newestRef.current).limit(limit);
    if (data && data.length) {
      setPending((p) => [...data as T[], ...p].slice(0, limit));
    }
  }, [table, orderBy, limit, refresh]);

  const startPolling = useCallback(() => {
    if (pollRef.current != null) return;
    pollRef.current = window.setInterval(pollOnce, POLL_MS);
  }, [pollOnce]);

  const stopPolling = useCallback(() => {
    if (pollRef.current != null) { window.clearInterval(pollRef.current); pollRef.current = null; }
  }, []);

  const connect = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    const opts: any = { event: "INSERT", schema: "public", table };
    if (filter) opts.filter = filter;
    const ch = supabase.channel(`rt-${table}-${cacheKey}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", opts, (payload) => {
        const row = payload.new as T;
        setPending((p) => {
          if (p.some((x) => x.id === row.id)) return p;
          return [row, ...p].slice(0, limit);
        });
      })
      .subscribe((s) => {
        if (s === "SUBSCRIBED") {
          setStatus("connected");
          backoffIdx.current = 0;
          stopPolling();
        } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") {
          setStatus("polling");
          startPolling();
          const delay = BACKOFF[Math.min(backoffIdx.current, BACKOFF.length - 1)];
          backoffIdx.current++;
          if (reconnectTimer.current) window.clearTimeout(reconnectTimer.current);
          reconnectTimer.current = window.setTimeout(connect, delay);
        }
      });
    channelRef.current = ch;
  }, [table, filter, cacheKey, limit, startPolling, stopPolling]);

  useEffect(() => {
    refresh();
    connect();
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      stopPolling();
      if (reconnectTimer.current) window.clearTimeout(reconnectTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, cacheKey]);

  const applyPending = useCallback(() => {
    setItems((cur) => {
      const merged = [...pending, ...cur];
      const seen = new Set<string>();
      const dedup = merged.filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true)));
      const trimmed = dedup.slice(0, limit);
      writeCache(cacheKey, trimmed);
      newestRef.current = (trimmed[0] as any)?.[orderBy] ?? newestRef.current;
      return trimmed;
    });
    setPending([]);
  }, [pending, limit, cacheKey, orderBy]);

  return { items, pending, pendingCount: pending.length, applyPending, status, refresh };
}
