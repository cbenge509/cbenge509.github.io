/** The "How I got here" timeline, newest first. `years` is the number of dots on the rail. */
export const TIMELINE: readonly {
  span: string;
  place: string;
  text: string;
  years: number;
  notes: readonly {year: number; text: string}[];
}[] = [
  {
    span: '2024 to now',
    place: 'Google',
    text: 'I lead a team of engineers who work side by side with public sector agencies. We try a lot of ideas quickly and put our weight behind the few that hold up.',
    years: 3,
    notes: [
      {
        year: 2026,
        text: 'Patent granted for predicting memory failures',
      },
      {
        year: 2025,
        text: 'M.S. in Computer Science, Columbia',
      },
    ],
  },
  {
    span: '2023 to 2024',
    place: 'U.S. Federal Government',
    text: 'I was the AI branch chief in a research division, dual-hatted as the principal investigator on its AI projects. If the science or the ethics were off, that was on me. More importantly, the research needed to bear fruit for the mission.',
    years: 1,
    notes: [],
  },
  {
    span: '2019 to 2023',
    place: 'Microsoft Azure',
    text: 'I came back to Microsoft to lead AI in healthcare (commercial and federal), then moved to the product team to form and grow a data science practice for the hardware behind all of Azure. It grew to 120 people on five continents.',
    years: 4,
    notes: [
      {
        year: 2023,
        text: 'STIM and Ticket-BERT published',
      },
      {
        year: 2022,
        text: 'BERTVision published',
      },
      {
        year: 2021,
        text: 'Master of Information and Data Science, UC Berkeley',
      },
      {
        year: 2020,
        text: "Platinum Club, Microsoft's top annual award",
      },
    ],
  },
  {
    span: '2015 to 2019',
    place: 'U.S. Senate',
    text: "Engineering lead for enterprise databases running every Senate office and committee. I also led some of the Senate's earliest machine learning experiments.",
    years: 4,
    notes: [
      {
        year: 2019,
        text: 'First place, World Bank documents',
      },
      {
        year: 2017,
        text: 'First place, graduate earnings',
      },
    ],
  },
  {
    span: '2005 to 2015',
    place: 'Microsoft, in the field',
    text: "Ten years of walking into other people's hardest data problems. Healthcare companies first, then federal agencies, then Army commands in Germany and Kuwait.",
    years: 10,
    notes: [
      {
        year: 2013,
        text: 'Microsoft Certified Solutions Master, SQL Server',
      },
      {
        year: 2012,
        text: 'B.S. in Information Systems, Indiana Wesleyan',
      },
    ],
  },
  {
    span: '1996 to 2007',
    place: 'Where it started: relational databases',
    text: "I started in systems administration at Anthem, quickly moved to writing software, then became a DBA by accident and fell in love with data. Then came a startup called Powerway, where I designed the product's data store, and Alcoa, where I evolved into data warehousing and analytics.",
    years: 9,
    notes: [
      {
        year: 2000,
        text: 'Employee 15 at Powerway, which grew past 300',
      },
    ],
  },
];
