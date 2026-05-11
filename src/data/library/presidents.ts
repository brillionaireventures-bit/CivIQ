// Sources: whitehouse.gov, Library of Congress, supremecourt.gov. Unbiased factual data.

export interface CabinetMember {
  role: string;
  name: string;
  since?: string;
  party?: string;
}

export interface SupremeCourtJustice {
  name: string;
  role: "Chief Justice" | "Associate Justice";
  appointedBy?: string;
  appointedYear?: number;
}

export interface President {
  number: number;
  name: string;
  party: string;
  termStart: string; // YYYY
  termEnd?: string;  // YYYY or undefined if current
  vicePresident?: string;
  birthYear?: number;
  deathYear?: number;
  homeState?: string;
  notableFor?: string;
}

export const PRESIDENTS: President[] = [
  { number: 1, name: "George Washington", party: "Unaffiliated", termStart: "1789", termEnd: "1797", vicePresident: "John Adams", birthYear: 1732, deathYear: 1799, homeState: "Virginia", notableFor: "First president; established many executive precedents." },
  { number: 2, name: "John Adams", party: "Federalist", termStart: "1797", termEnd: "1801", vicePresident: "Thomas Jefferson", birthYear: 1735, deathYear: 1826, homeState: "Massachusetts", notableFor: "Signed the Alien and Sedition Acts." },
  { number: 3, name: "Thomas Jefferson", party: "Democratic-Republican", termStart: "1801", termEnd: "1809", vicePresident: "Aaron Burr; George Clinton", birthYear: 1743, deathYear: 1826, homeState: "Virginia", notableFor: "Authored the Declaration of Independence; Louisiana Purchase." },
  { number: 4, name: "James Madison", party: "Democratic-Republican", termStart: "1809", termEnd: "1817", vicePresident: "George Clinton; Elbridge Gerry", birthYear: 1751, deathYear: 1836, homeState: "Virginia", notableFor: "Father of the Constitution; led during War of 1812." },
  { number: 5, name: "James Monroe", party: "Democratic-Republican", termStart: "1817", termEnd: "1825", vicePresident: "Daniel D. Tompkins", birthYear: 1758, deathYear: 1831, homeState: "Virginia", notableFor: "Issued the Monroe Doctrine." },
  { number: 6, name: "John Quincy Adams", party: "Democratic-Republican", termStart: "1825", termEnd: "1829", vicePresident: "John C. Calhoun", birthYear: 1767, deathYear: 1848, homeState: "Massachusetts", notableFor: "Promoted federal investment in infrastructure." },
  { number: 7, name: "Andrew Jackson", party: "Democratic", termStart: "1829", termEnd: "1837", vicePresident: "John C. Calhoun; Martin Van Buren", birthYear: 1767, deathYear: 1845, homeState: "Tennessee", notableFor: "Signed the Indian Removal Act; expanded executive power." },
  { number: 8, name: "Martin Van Buren", party: "Democratic", termStart: "1837", termEnd: "1841", vicePresident: "Richard M. Johnson", birthYear: 1782, deathYear: 1862, homeState: "New York", notableFor: "Presided during the Panic of 1837." },
  { number: 9, name: "William Henry Harrison", party: "Whig", termStart: "1841", termEnd: "1841", vicePresident: "John Tyler", birthYear: 1773, deathYear: 1841, homeState: "Ohio", notableFor: "Died 31 days into office; shortest presidency." },
  { number: 10, name: "John Tyler", party: "Whig", termStart: "1841", termEnd: "1845", birthYear: 1790, deathYear: 1862, homeState: "Virginia", notableFor: "First vice president to assume the presidency upon a death in office." },
  { number: 11, name: "James K. Polk", party: "Democratic", termStart: "1845", termEnd: "1849", vicePresident: "George M. Dallas", birthYear: 1795, deathYear: 1849, homeState: "Tennessee", notableFor: "Oversaw the Mexican–American War and major territorial expansion." },
  { number: 12, name: "Zachary Taylor", party: "Whig", termStart: "1849", termEnd: "1850", vicePresident: "Millard Fillmore", birthYear: 1784, deathYear: 1850, homeState: "Louisiana", notableFor: "Died in office during the debate over slavery in new territories." },
  { number: 13, name: "Millard Fillmore", party: "Whig", termStart: "1850", termEnd: "1853", birthYear: 1800, deathYear: 1874, homeState: "New York", notableFor: "Signed the Compromise of 1850." },
  { number: 14, name: "Franklin Pierce", party: "Democratic", termStart: "1853", termEnd: "1857", vicePresident: "William R. King", birthYear: 1804, deathYear: 1869, homeState: "New Hampshire", notableFor: "Signed the Kansas–Nebraska Act." },
  { number: 15, name: "James Buchanan", party: "Democratic", termStart: "1857", termEnd: "1861", vicePresident: "John C. Breckinridge", birthYear: 1791, deathYear: 1868, homeState: "Pennsylvania", notableFor: "Served as the country moved toward civil war." },
  { number: 16, name: "Abraham Lincoln", party: "Republican", termStart: "1861", termEnd: "1865", vicePresident: "Hannibal Hamlin; Andrew Johnson", birthYear: 1809, deathYear: 1865, homeState: "Illinois", notableFor: "Led the Union during the Civil War; issued the Emancipation Proclamation." },
  { number: 17, name: "Andrew Johnson", party: "National Union", termStart: "1865", termEnd: "1869", birthYear: 1808, deathYear: 1875, homeState: "Tennessee", notableFor: "First president impeached by the House; acquitted by the Senate." },
  { number: 18, name: "Ulysses S. Grant", party: "Republican", termStart: "1869", termEnd: "1877", vicePresident: "Schuyler Colfax; Henry Wilson", birthYear: 1822, deathYear: 1885, homeState: "Ohio", notableFor: "Civil War general; presided during Reconstruction." },
  { number: 19, name: "Rutherford B. Hayes", party: "Republican", termStart: "1877", termEnd: "1881", vicePresident: "William A. Wheeler", birthYear: 1822, deathYear: 1893, homeState: "Ohio", notableFor: "Ended Reconstruction." },
  { number: 20, name: "James A. Garfield", party: "Republican", termStart: "1881", termEnd: "1881", vicePresident: "Chester A. Arthur", birthYear: 1831, deathYear: 1881, homeState: "Ohio", notableFor: "Assassinated six months into his term." },
  { number: 21, name: "Chester A. Arthur", party: "Republican", termStart: "1881", termEnd: "1885", birthYear: 1829, deathYear: 1886, homeState: "New York", notableFor: "Signed the Pendleton Civil Service Reform Act." },
  { number: 22, name: "Grover Cleveland", party: "Democratic", termStart: "1885", termEnd: "1889", vicePresident: "Thomas A. Hendricks", birthYear: 1837, deathYear: 1908, homeState: "New York", notableFor: "First of two non-consecutive terms." },
  { number: 23, name: "Benjamin Harrison", party: "Republican", termStart: "1889", termEnd: "1893", vicePresident: "Levi P. Morton", birthYear: 1833, deathYear: 1901, homeState: "Indiana", notableFor: "Signed the Sherman Antitrust Act." },
  { number: 24, name: "Grover Cleveland", party: "Democratic", termStart: "1893", termEnd: "1897", vicePresident: "Adlai Stevenson I", birthYear: 1837, deathYear: 1908, homeState: "New York", notableFor: "Only president to serve two non-consecutive terms (until 2025)." },
  { number: 25, name: "William McKinley", party: "Republican", termStart: "1897", termEnd: "1901", vicePresident: "Garret Hobart; Theodore Roosevelt", birthYear: 1843, deathYear: 1901, homeState: "Ohio", notableFor: "Led the U.S. through the Spanish–American War; assassinated in 1901." },
  { number: 26, name: "Theodore Roosevelt", party: "Republican", termStart: "1901", termEnd: "1909", vicePresident: "Charles W. Fairbanks", birthYear: 1858, deathYear: 1919, homeState: "New York", notableFor: "Progressive reforms; trust-busting; established national parks." },
  { number: 27, name: "William Howard Taft", party: "Republican", termStart: "1909", termEnd: "1913", vicePresident: "James S. Sherman", birthYear: 1857, deathYear: 1930, homeState: "Ohio", notableFor: "Later served as Chief Justice of the United States." },
  { number: 28, name: "Woodrow Wilson", party: "Democratic", termStart: "1913", termEnd: "1921", vicePresident: "Thomas R. Marshall", birthYear: 1856, deathYear: 1924, homeState: "New Jersey", notableFor: "Led the U.S. during World War I; proposed the League of Nations." },
  { number: 29, name: "Warren G. Harding", party: "Republican", termStart: "1921", termEnd: "1923", vicePresident: "Calvin Coolidge", birthYear: 1865, deathYear: 1923, homeState: "Ohio", notableFor: "Died in office; administration marked by the Teapot Dome scandal." },
  { number: 30, name: "Calvin Coolidge", party: "Republican", termStart: "1923", termEnd: "1929", vicePresident: "Charles G. Dawes", birthYear: 1872, deathYear: 1933, homeState: "Massachusetts", notableFor: "Presided during much of the 1920s economic boom." },
  { number: 31, name: "Herbert Hoover", party: "Republican", termStart: "1929", termEnd: "1933", vicePresident: "Charles Curtis", birthYear: 1874, deathYear: 1964, homeState: "California", notableFor: "Presidency began months before the onset of the Great Depression." },
  { number: 32, name: "Franklin D. Roosevelt", party: "Democratic", termStart: "1933", termEnd: "1945", vicePresident: "John N. Garner; Henry A. Wallace; Harry S. Truman", birthYear: 1882, deathYear: 1945, homeState: "New York", notableFor: "New Deal; led the U.S. through most of World War II; only president elected four times." },
  { number: 33, name: "Harry S. Truman", party: "Democratic", termStart: "1945", termEnd: "1953", vicePresident: "Alben W. Barkley", birthYear: 1884, deathYear: 1972, homeState: "Missouri", notableFor: "Authorized use of atomic weapons against Japan; Truman Doctrine; Marshall Plan." },
  { number: 34, name: "Dwight D. Eisenhower", party: "Republican", termStart: "1953", termEnd: "1961", vicePresident: "Richard Nixon", birthYear: 1890, deathYear: 1969, homeState: "Kansas", notableFor: "Established the Interstate Highway System." },
  { number: 35, name: "John F. Kennedy", party: "Democratic", termStart: "1961", termEnd: "1963", vicePresident: "Lyndon B. Johnson", birthYear: 1917, deathYear: 1963, homeState: "Massachusetts", notableFor: "Cuban Missile Crisis; assassinated in 1963." },
  { number: 36, name: "Lyndon B. Johnson", party: "Democratic", termStart: "1963", termEnd: "1969", vicePresident: "Hubert Humphrey", birthYear: 1908, deathYear: 1973, homeState: "Texas", notableFor: "Civil Rights Act; Voting Rights Act; Medicare and Medicaid; Vietnam War escalation." },
  { number: 37, name: "Richard Nixon", party: "Republican", termStart: "1969", termEnd: "1974", vicePresident: "Spiro Agnew; Gerald Ford", birthYear: 1913, deathYear: 1994, homeState: "California", notableFor: "Opened diplomatic relations with China; resigned amid the Watergate scandal." },
  { number: 38, name: "Gerald Ford", party: "Republican", termStart: "1974", termEnd: "1977", vicePresident: "Nelson Rockefeller", birthYear: 1913, deathYear: 2006, homeState: "Michigan", notableFor: "Only president never elected as either president or vice president." },
  { number: 39, name: "Jimmy Carter", party: "Democratic", termStart: "1977", termEnd: "1981", vicePresident: "Walter Mondale", birthYear: 1924, deathYear: 2024, homeState: "Georgia", notableFor: "Camp David Accords; Iran hostage crisis." },
  { number: 40, name: "Ronald Reagan", party: "Republican", termStart: "1981", termEnd: "1989", vicePresident: "George H. W. Bush", birthYear: 1911, deathYear: 2004, homeState: "California", notableFor: "Tax cuts; military buildup; end of the Cold War era." },
  { number: 41, name: "George H. W. Bush", party: "Republican", termStart: "1989", termEnd: "1993", vicePresident: "Dan Quayle", birthYear: 1924, deathYear: 2018, homeState: "Texas", notableFor: "Persian Gulf War; signed the Americans with Disabilities Act." },
  { number: 42, name: "Bill Clinton", party: "Democratic", termStart: "1993", termEnd: "2001", vicePresident: "Al Gore", birthYear: 1946, homeState: "Arkansas", notableFor: "Oversaw a period of economic expansion; impeached by the House and acquitted by the Senate." },
  { number: 43, name: "George W. Bush", party: "Republican", termStart: "2001", termEnd: "2009", vicePresident: "Dick Cheney", birthYear: 1946, homeState: "Texas", notableFor: "Led U.S. response to the September 11 attacks; wars in Afghanistan and Iraq." },
  { number: 44, name: "Barack Obama", party: "Democratic", termStart: "2009", termEnd: "2017", vicePresident: "Joe Biden", birthYear: 1961, homeState: "Illinois", notableFor: "First Black president; signed the Affordable Care Act." },
  { number: 45, name: "Donald Trump", party: "Republican", termStart: "2017", termEnd: "2021", vicePresident: "Mike Pence", birthYear: 1946, homeState: "Florida", notableFor: "Tax Cuts and Jobs Act; impeached twice by the House and acquitted by the Senate." },
  { number: 46, name: "Joseph R. Biden", party: "Democratic", termStart: "2021", termEnd: "2025", vicePresident: "Kamala Harris", birthYear: 1942, homeState: "Delaware", notableFor: "Infrastructure Investment and Jobs Act; CHIPS and Science Act; Inflation Reduction Act." },
  { number: 47, name: "Donald Trump", party: "Republican", termStart: "2025", vicePresident: "JD Vance", birthYear: 1946, homeState: "Florida", notableFor: "Second president to serve non-consecutive terms, after Grover Cleveland." },
];

// Current cabinet of the 47th administration (as of 2025).
export const CURRENT_CABINET: CabinetMember[] = [
  { role: "Vice President", name: "JD Vance", since: "January 2025", party: "Republican" },
  { role: "Secretary of State", name: "Marco Rubio", since: "January 2025" },
  { role: "Secretary of the Treasury", name: "Scott Bessent", since: "January 2025" },
  { role: "Secretary of Defense", name: "Pete Hegseth", since: "January 2025" },
  { role: "Attorney General", name: "Pam Bondi", since: "February 2025" },
  { role: "Secretary of the Interior", name: "Doug Burgum", since: "February 2025" },
  { role: "Secretary of Agriculture", name: "Brooke Rollins", since: "February 2025" },
  { role: "Secretary of Commerce", name: "Howard Lutnick", since: "February 2025" },
  { role: "Secretary of Labor", name: "Lori Chavez-DeRemer", since: "March 2025" },
  { role: "Secretary of Health and Human Services", name: "Robert F. Kennedy Jr.", since: "February 2025" },
  { role: "Secretary of Housing and Urban Development", name: "Scott Turner", since: "February 2025" },
  { role: "Secretary of Transportation", name: "Sean Duffy", since: "January 2025" },
  { role: "Secretary of Energy", name: "Chris Wright", since: "February 2025" },
  { role: "Secretary of Education", name: "Linda McMahon", since: "March 2025" },
  { role: "Secretary of Veterans Affairs", name: "Doug Collins", since: "February 2025" },
  { role: "Secretary of Homeland Security", name: "Kristi Noem", since: "January 2025" },
  { role: "White House Chief of Staff", name: "Susie Wiles", since: "January 2025" },
  { role: "U.S. Trade Representative", name: "Jamieson Greer", since: "February 2025" },
  { role: "Director of National Intelligence", name: "Tulsi Gabbard", since: "February 2025" },
  { role: "Administrator of the EPA", name: "Lee Zeldin", since: "January 2025" },
  { role: "Director of the Office of Management and Budget", name: "Russell Vought", since: "February 2025" },
  { role: "Administrator of the Small Business Administration", name: "Kelly Loeffler", since: "February 2025" },
  { role: "U.S. Ambassador to the United Nations", name: "Mike Waltz", since: "2025" },
  { role: "CIA Director", name: "John Ratcliffe", since: "January 2025" },
];

// Source: supremecourt.gov
export const SUPREME_COURT_JUSTICES: SupremeCourtJustice[] = [
  { name: "John G. Roberts Jr.", role: "Chief Justice", appointedBy: "George W. Bush", appointedYear: 2005 },
  { name: "Clarence Thomas", role: "Associate Justice", appointedBy: "George H. W. Bush", appointedYear: 1991 },
  { name: "Samuel A. Alito Jr.", role: "Associate Justice", appointedBy: "George W. Bush", appointedYear: 2006 },
  { name: "Sonia Sotomayor", role: "Associate Justice", appointedBy: "Barack Obama", appointedYear: 2009 },
  { name: "Elena Kagan", role: "Associate Justice", appointedBy: "Barack Obama", appointedYear: 2010 },
  { name: "Neil M. Gorsuch", role: "Associate Justice", appointedBy: "Donald Trump", appointedYear: 2017 },
  { name: "Brett M. Kavanaugh", role: "Associate Justice", appointedBy: "Donald Trump", appointedYear: 2018 },
  { name: "Amy Coney Barrett", role: "Associate Justice", appointedBy: "Donald Trump", appointedYear: 2020 },
  { name: "Ketanji Brown Jackson", role: "Associate Justice", appointedBy: "Joseph R. Biden", appointedYear: 2022 },
];
