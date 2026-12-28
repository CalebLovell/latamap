<div align="center">

<h1>
  <img src="public/icon-192.png" alt="" width="80" /><br />
  Latamap
</h1>

_Pick any day since 1789 and see who governed Latin America._

**[latamap.com](https://www.latamap.com)** · [Español](https://www.latamap.com/es) · [Português](https://www.latamap.com/pt)

[![Tests](https://github.com/CalebLovell/latamap/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/CalebLovell/latamap/actions/workflows/ci.yml)

<br />

<img src=".github/assets/screenshots/dictatorships.jpg" alt="The map on June 1st, 1977. Most of South America is blue and crosshatched, for right-wing governments that allowed no elections. A panel shows Argentina under Jorge Rafael Videla" />

</div>

<br />

I studied political science and never got over Latin American history, so I put it on a map. Red is the left, blue is
the right, and the lines show who ruled without free elections.

Press play and two centuries go by: colonies break away, coups come and go, and whole continents change color within a
few years. In June 2023 it [went viral on Twitter](https://www.caleblovell.com/blog/going-viral-on-twitter), where
thousands of people combed through it and told me what I got wrong.

<table>
  <tr>
    <td><img src=".github/assets/screenshots/independence.jpg" alt="October 12th, 1822: Mexico is an empire, Brazil has just become one, and Cuba, Puerto Rico and Bolivia are still colonies" /></td>
    <td><img src=".github/assets/screenshots/spanish.jpg" alt="The map in Spanish on February 16th, 1959, just after the Cuban Revolution" /></td>
  </tr>
  <tr>
    <td><img src=".github/assets/screenshots/pink-tide.jpg" alt="January 20th, 2009: most of South America is red. A timeline of events is open beside the map" /></td>
    <td><img src=".github/assets/screenshots/launch-week.jpg" alt="June 12th, 2023, the week the map went viral, with Colombia selected" /></td>
  </tr>
</table>

## What it does

- **Any day from 1789 to today**, with a slider, a date picker or autoplay.
- **Over 1,700 leaders**, each with their party, their time in office and where they stood.
- **How each country was governed**: as a democracy, as an autocracy or by a foreign power.
- **A timeline of events** that takes you to the day they happened.
- **English, Spanish and Portuguese**, on phones, with a keyboard or with a screen reader.

Every view has its own address, so you can share
[the day Allende fell](https://www.latamap.com/?date=1973-09-11&country=Chile).

## Where the data comes from

Leanings and government types come from published datasets where possible, such as
[Global Leader Ideology](https://doi.org/10.1017/S0007123422000217) and the
[Lexical Index of Electoral Democracy](https://doi.org/10.1177/0010414015581050), and otherwise from Wikipedia and other
reference pages. The icons in the data panel open the source behind each rating.

Squeezing every president since 1789 onto one line from left to right is an oversimplification. It's a quick reference
and a fun way in, not an authority.

## Built with

[TanStack Start](https://tanstack.com/start), [D3](https://d3js.org), [Prisma](https://www.prisma.io) with PostgreSQL and
[Tailwind CSS](https://tailwindcss.com), hosted on [Vercel](https://vercel.com). I wrote about
[how I built it](https://www.caleblovell.com/blog/building-latamap-website).

Found a mistake? [Tell me about it](https://github.com/CalebLovell/latamap/issues/new/choose), ideally with a source.

---

Made by [Caleb Lovell](https://www.caleblovell.com). [All rights reserved](LICENSE).
