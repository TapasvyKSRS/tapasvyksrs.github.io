# tapasvyksrs.github.io

My portfolio page. Plain HTML, CSS and JavaScript, so there is nothing to install.

| To change | Edit |
|---|---|
| Home page | `index.html` |
| About me | `about.html` |
| Project pages | `projects/`, one file per project |
| Resume | replace `resume.pdf` (use the version without phone number) |
| Pictures and videos | `media/` |
| Colours and layout | `style.css` |
| Animation at the top | `script.js`, `scene.js`, data in `tracks.js` |
| Tracker comparison | `projects/tracking.js`, data in `projects/versions.js` |

**Add a project:** in `index.html`, copy one `<article class="project">` block and
change the text. For a project with its own page, copy a file in `projects/` as
well and link to it.

**Preview:** open `index.html` in a browser.

**Publish:** `git add -A`, `git commit -m "Update"`, `git push`. The page updates
after a few minutes.

The animation shows the output of
[my tracker](https://github.com/TapasvyKSRS/cv-segmentation-tracking). Video:
PETS 2009, sequence S2.L1, from [MOTChallenge MOT15](https://motchallenge.net/data/MOT15).
Font: Overpass, SIL Open Font License (`fonts/OFL.txt`).
