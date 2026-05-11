// Sources: Library of Congress, National Archives, History.com. Unbiased factual summaries.

export type HistoryEra =
  | "Colonial & Founding"
  | "Early Republic & Expansion"
  | "Civil War & Reconstruction"
  | "Industrial, Progressive, World Wars"
  | "Modern Era";

export interface HistoryEvent {
  year: number;
  title: string;
  era: HistoryEra;
  summary: string;
  significance: string;
}

export const US_HISTORY_EVENTS: HistoryEvent[] = [
  // Colonial & Founding
  { year: 1607, title: "Founding of Jamestown", era: "Colonial & Founding", summary: "English settlers established Jamestown in Virginia, the first permanent English colony in North America.", significance: "Marked the beginning of sustained English colonization of the Americas." },
  { year: 1620, title: "Mayflower Compact", era: "Colonial & Founding", summary: "Pilgrims aboard the Mayflower signed a self-governance agreement before landing at Plymouth.", significance: "An early example of self-government among European settlers in North America." },
  { year: 1754, title: "French and Indian War begins", era: "Colonial & Founding", summary: "Conflict between Britain and France over North American territory; ended in 1763 with British victory.", significance: "Reshaped the colonial map and led Britain to impose new taxes on the colonies." },
  { year: 1773, title: "Boston Tea Party", era: "Colonial & Founding", summary: "Colonists in Boston dumped British tea into the harbor in protest of the Tea Act.", significance: "Escalated tensions between Britain and the American colonies." },
  { year: 1776, title: "Declaration of Independence", era: "Colonial & Founding", summary: "Continental Congress adopted the Declaration on July 4.", significance: "Formally announced the colonies' separation from Britain." },
  { year: 1787, title: "Constitutional Convention", era: "Colonial & Founding", summary: "Delegates met in Philadelphia and drafted the U.S. Constitution.", significance: "Created the framework for the federal government still in use today." },

  // Early Republic & Expansion
  { year: 1803, title: "Louisiana Purchase", era: "Early Republic & Expansion", summary: "The United States purchased approximately 828,000 square miles from France for $15 million.", significance: "Doubled the size of the United States." },
  { year: 1812, title: "War of 1812", era: "Early Republic & Expansion", summary: "Conflict between the United States and Britain over trade restrictions and maritime rights; ended in 1815.", significance: "Strengthened American national identity and ended British interference with U.S. shipping." },
  { year: 1823, title: "Monroe Doctrine", era: "Early Republic & Expansion", summary: "President James Monroe declared opposition to further European colonization in the Americas.", significance: "Established a long-standing principle of U.S. foreign policy in the Western Hemisphere." },
  { year: 1830, title: "Indian Removal Act", era: "Early Republic & Expansion", summary: "Authorized the federal government to relocate Native American tribes from southeastern states to lands west of the Mississippi.", significance: "Led to the forced displacement known as the Trail of Tears." },
  { year: 1846, title: "Mexican–American War begins", era: "Early Republic & Expansion", summary: "War between the U.S. and Mexico that ended in 1848 with the Treaty of Guadalupe Hidalgo.", significance: "Resulted in U.S. acquisition of present-day California, Nevada, Utah, and parts of other states." },
  { year: 1848, title: "Seneca Falls Convention", era: "Early Republic & Expansion", summary: "First women's rights convention in the United States, held in Seneca Falls, New York.", significance: "Launched the organized women's suffrage movement in the U.S." },

  // Civil War & Reconstruction
  { year: 1861, title: "American Civil War begins", era: "Civil War & Reconstruction", summary: "Conflict between the Union and the Confederacy began with the attack on Fort Sumter.", significance: "Resulted in the abolition of slavery and the preservation of the Union." },
  { year: 1863, title: "Emancipation Proclamation", era: "Civil War & Reconstruction", summary: "President Lincoln declared enslaved people in Confederate states to be free.", significance: "Reframed the Civil War as a struggle over slavery." },
  { year: 1865, title: "End of the Civil War; 13th Amendment", era: "Civil War & Reconstruction", summary: "Confederate forces surrendered at Appomattox; the 13th Amendment abolished slavery nationwide.", significance: "Ended slavery in the United States." },
  { year: 1868, title: "14th Amendment ratified", era: "Civil War & Reconstruction", summary: "Granted citizenship to all persons born or naturalized in the United States and guaranteed equal protection of the laws.", significance: "Foundational basis for many later civil rights rulings." },
  { year: 1870, title: "15th Amendment ratified", era: "Civil War & Reconstruction", summary: "Prohibited denial of the right to vote based on race, color, or previous condition of servitude.", significance: "Extended voting rights to Black men, though enforcement remained limited for decades." },

  // Industrial, Progressive, World Wars
  { year: 1869, title: "First transcontinental railroad completed", era: "Industrial, Progressive, World Wars", summary: "Union Pacific and Central Pacific lines met at Promontory Summit, Utah.", significance: "Connected the eastern and western United States by rail." },
  { year: 1898, title: "Spanish–American War", era: "Industrial, Progressive, World Wars", summary: "Brief war that resulted in U.S. acquisition of Puerto Rico, Guam, and the Philippines.", significance: "Marked the emergence of the U.S. as a global power." },
  { year: 1917, title: "United States enters World War I", era: "Industrial, Progressive, World Wars", summary: "The U.S. declared war on Germany on April 6, 1917.", significance: "American troops contributed to the Allied victory in 1918." },
  { year: 1920, title: "19th Amendment ratified", era: "Industrial, Progressive, World Wars", summary: "Prohibited denial of the right to vote based on sex.", significance: "Extended voting rights to women nationwide." },
  { year: 1929, title: "Stock Market Crash", era: "Industrial, Progressive, World Wars", summary: "The October 1929 crash on Wall Street triggered the Great Depression.", significance: "Led to the most severe economic downturn in U.S. history and to New Deal reforms." },
  { year: 1933, title: "New Deal begins", era: "Industrial, Progressive, World Wars", summary: "President Franklin D. Roosevelt launched a series of programs to address the Great Depression.", significance: "Expanded the federal government's role in the economy and social welfare." },
  { year: 1941, title: "Attack on Pearl Harbor", era: "Industrial, Progressive, World Wars", summary: "Japanese forces attacked the U.S. naval base in Hawaii on December 7, 1941.", significance: "Brought the United States into World War II." },
  { year: 1944, title: "D-Day", era: "Industrial, Progressive, World Wars", summary: "Allied forces landed in Normandy, France on June 6, 1944.", significance: "Began the liberation of Western Europe from Nazi occupation." },
  { year: 1945, title: "End of World War II", era: "Industrial, Progressive, World Wars", summary: "Germany surrendered in May; Japan surrendered in September following the atomic bombings of Hiroshima and Nagasaki.", significance: "Established the U.S. as a leading global superpower." },

  // Modern Era
  { year: 1947, title: "Cold War begins", era: "Modern Era", summary: "Truman Doctrine and Marshall Plan established U.S. policy of containing Soviet influence.", significance: "Defined American foreign policy for nearly half a century." },
  { year: 1954, title: "Brown v. Board of Education", era: "Modern Era", summary: "Supreme Court unanimously ruled that racial segregation in public schools is unconstitutional.", significance: "Landmark civil rights decision that overturned 'separate but equal.'" },
  { year: 1964, title: "Civil Rights Act", era: "Modern Era", summary: "Outlawed discrimination based on race, color, religion, sex, or national origin.", significance: "Cornerstone of modern federal civil rights law." },
  { year: 1965, title: "Voting Rights Act", era: "Modern Era", summary: "Banned discriminatory voting practices such as literacy tests.", significance: "Significantly increased voter registration among Black Americans, especially in the South." },
  { year: 1969, title: "Apollo 11 Moon landing", era: "Modern Era", summary: "Neil Armstrong and Buzz Aldrin became the first humans to walk on the Moon.", significance: "Marked a milestone in space exploration and Cold War competition." },
  { year: 1973, title: "End of U.S. combat role in Vietnam", era: "Modern Era", summary: "Paris Peace Accords ended direct U.S. military involvement in Vietnam.", significance: "Concluded the longest war in U.S. history at the time." },
  { year: 1974, title: "Resignation of President Nixon", era: "Modern Era", summary: "Richard Nixon resigned amid the Watergate scandal.", significance: "First presidential resignation in U.S. history." },
  { year: 1989, title: "Fall of the Berlin Wall", era: "Modern Era", summary: "The Berlin Wall fell, symbolizing the end of the Cold War era in Europe.", significance: "Preceded the dissolution of the Soviet Union in 1991." },
  { year: 2001, title: "September 11 attacks", era: "Modern Era", summary: "Coordinated terrorist attacks killed nearly 3,000 people in New York, Virginia, and Pennsylvania.", significance: "Led to the wars in Afghanistan and Iraq and major changes in U.S. national security policy." },
  { year: 2008, title: "Global financial crisis", era: "Modern Era", summary: "Collapse of major financial institutions triggered the deepest recession since the 1930s.", significance: "Led to major financial reforms including the Dodd-Frank Act of 2010." },
  { year: 2009, title: "Inauguration of Barack Obama", era: "Modern Era", summary: "Obama was sworn in as the 44th president, the first Black American to hold the office.", significance: "A historic milestone in U.S. politics." },
  { year: 2020, title: "COVID-19 pandemic", era: "Modern Era", summary: "The COVID-19 pandemic caused widespread illness, economic disruption, and major federal relief legislation.", significance: "Largest public health crisis in the U.S. in over a century." },
  { year: 2021, title: "January 6 Capitol breach", era: "Modern Era", summary: "Supporters of President Trump entered the U.S. Capitol during certification of the 2020 electoral results.", significance: "Prompted a second impeachment of President Trump and ongoing legal proceedings." },
  { year: 2025, title: "Second inauguration of Donald Trump", era: "Modern Era", summary: "Donald Trump was inaugurated as the 47th president on January 20, 2025.", significance: "Trump became the second president to serve non-consecutive terms, after Grover Cleveland." },
];
