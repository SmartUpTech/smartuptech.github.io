# Independent check of the "How it is calculated" examples

These scripts recompute the worked examples of the page (1 January 2027, New Delhi) with the Swiss Ephemeris
(`pip install pyswisseph`), without using the app or the web engine.

- `indep.py`: Sun and Moon, sunrise and sunset, tithi, karana, nakshatra, yoga, month (`python indep.py 2027-01-01`).
- `indep2.py`: day parts, Rahu Kalam, Yamaganda, Gulika, Dur Muhurta, Abhijit, Vijaya, Brahma Muhurta, Choghadiya, Amrit Kaal.
- `indep3.py`: Ekadashi parana, Pradosh, Nishita, Sankashti and Makar Sankranti examples.
- `day.json`, `fest.json`: the results printed on the page.
