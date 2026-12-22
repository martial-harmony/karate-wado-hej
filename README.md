# just-the-docs-template

This is a *bare-minimum* template to create a [Jekyll] site that:

- uses the [Just the Docs] theme;
- can be built and published on [GitHub Pages];
- can be built and previewed locally, and published on other platforms.

More specifically, the created site:

- uses a gem-based approach, i.e. uses a `Gemfile` and loads the `just-the-docs` gem;
- uses the [GitHub Pages / Actions workflow] to build and publish the site on GitHub Pages.

To get started with creating a site, simply:

1. click "[use this template]" to create a GitHub repository
2. go to Settings > Pages > Build and deployment > Source, and select GitHub Actions

If you want to maintain your docs in the `docs` directory of an existing project repo, see [Hosting your docs from an existing project repo](#hosting-your-docs-from-an-existing-project-repo).

After completing the creation of your new site on GitHub, update it as needed:

## Replace the content of the template pages

Update the following files to your own content:

- `index.md` (your new home page)
- `README.md` (information for those who access your site repo on GitHub)

## Changing the version of the theme and/or Jekyll

Simply edit the relevant line(s) in the `Gemfile`.

## Adding a plugin

The Just the Docs theme automatically includes the [`jekyll-seo-tag`] plugin.

To add an extra plugin, you need to add it in the `Gemfile` *and* in `_config.yml`. For example, to add [`jekyll-default-layout`]:

- Add the following to your site's `Gemfile`:

  ```ruby
  gem "jekyll-default-layout"
  ```

- And add the following to your site's `_config.yml`:

  ```yaml
  plugins:
    - jekyll-default-layout
  ```

Note: If you are using a Jekyll version less than 3.5.0, use the `gems` key instead of `plugins`.

## Publishing your site on GitHub Pages

1.  If your created site is `YOUR-USERNAME/YOUR-SITE-NAME`, update `_config.yml` to:

    ```yaml
    title: YOUR TITLE
    description: YOUR DESCRIPTION
    theme: just-the-docs

    url: https://YOUR-USERNAME.github.io/YOUR-SITE-NAME

    aux_links: # remove if you don't want this link to appear on your pages
      Template Repository: https://github.com/YOUR-USERNAME/YOUR-SITE-NAME
    ```

2.  Push your updated `_config.yml` to your site on GitHub.

3.  In your newly created repo on GitHub:
    - go to the `Settings` tab -> `Pages` -> `Build and deployment`, then select `Source`: `GitHub Actions`.
    - if there were any failed Actions, go to the `Actions` tab and click on `Re-run jobs`.

## Building and previewing your site locally

Assuming [Jekyll] and [Bundler] are installed on your computer:

1.  Change your working directory to the root directory of your site.

2.  Run `bundle install`.

3.  Run `bundle exec jekyll serve` to build your site and preview it at `localhost:4000`.

    The built site is stored in the directory `_site`.

## Publishing your built site on a different platform

Just upload all the files in the directory `_site`.

## Customization

You're free to customize sites that you create with this template, however you like!

[Browse our documentation][Just the Docs] to learn more about how to use this theme.

## Hosting your docs from an existing project repo

You might want to maintain your docs in an existing project repo. Instead of creating a new repo using the [just-the-docs template](https://github.com/just-the-docs/just-the-docs-template), you can copy the template files into your existing repo and configure the template's Github Actions workflow to build from a `docs` directory. You can clone the template to your local machine or download the `.zip` file to access the files.

### Copy the template files

1.  Create a `.github/workflows` directory at your project root if your repo doesn't already have one. Copy the `pages.yml` file into this directory. GitHub Actions searches this directory for workflow files.

2.  Create a `docs` directory at your project root and copy all remaining template files into this directory.

### Modify the GitHub Actions workflow

The GitHub Actions workflow that builds and deploys your site to Github Pages is defined by the `pages.yml` file. You'll need to edit this file to that so that your build and deploy steps look to your `docs` directory, rather than the project root.

1.  Set the default `working-directory` param for the build job.

    ```yaml
    build:
      runs-on: ubuntu-latest
      defaults:
        run:
          working-directory: docs
    ```

2.  Set the `working-directory` param for the Setup Ruby step.

    ```yaml
    - name: Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.3'
          bundler-cache: true
          cache-version: 0
          working-directory: '${{ github.workspace }}/docs'
    ```

3.  Set the path param for the Upload artifact step:

    ```yaml
    - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: docs/_site/
    ```

4.  Modify the trigger so that only changes within the `docs` directory start the workflow. Otherwise, every change to your project (even those that don't affect the docs) would trigger a new site build and deploy.

    ```yaml
    on:
      push:
        branches:
          - "main"
        paths:
          - "docs/**"
    ```

## Licensing and Attribution

This repository is licensed under the [MIT License]. You are generally free to reuse or extend upon this code as you see fit; just include the original copy of the license (which is preserved when you "make a template"). While it's not necessary, we'd love to hear from you if you do use this template, and how we can improve it for future use!

The deployment GitHub Actions workflow is heavily based on GitHub's mixed-party [starter workflows]. A copy of their MIT License is available in [actions/starter-workflows].

----

[^1]: [It can take up to 10 minutes for changes to your site to publish after you push the changes to GitHub](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/creating-a-github-pages-site-with-jekyll#creating-your-site).

[Jekyll]: https://jekyllrb.com
[Just the Docs]: https://just-the-docs.github.io/just-the-docs/
[GitHub Pages]: https://docs.github.com/en/pages
[GitHub Pages / Actions workflow]: https://github.blog/changelog/2022-07-27-github-pages-custom-github-actions-workflows-beta/
[Bundler]: https://bundler.io
[use this template]: https://github.com/just-the-docs/just-the-docs-template/generate
[`jekyll-default-layout`]: https://github.com/benbalter/jekyll-default-layout
[`jekyll-seo-tag`]: https://jekyll.github.io/jekyll-seo-tag
[MIT License]: https://en.wikipedia.org/wiki/MIT_License
[starter workflows]: https://github.com/actions/starter-workflows/blob/main/pages/jekyll.yml
[actions/starter-workflows]: https://github.com/actions/starter-workflows/blob/main/LICENSE

## Learn & Play

Open `/play/` for the visual dictionary, body map, word builder,
listening practice, vocabulary quiz, flashcards and belt challenges.
The first four modes include practice rounds for each collection.
The Kyu Grading Syllabus links directly
to each grade using `/play/?kyu=8` through `/play/?kyu=1`. Quiz records
are stored by mode, language and topic or belt in the current browser.

Jekyll embeds the five-column tables (Romaji, English, Svenska, 日本語,
中文) from the children of Fundamental Terms and Kyu Grading Syllabus.
Edit the original tables to update the quizzes. Quick Reference is excluded.
Belt challenges remove Mon grade markers from choices and test terminology
from one syllabus at a time. They do not assess practical grading readiness.

To maintain the lessons:

- In `assets/play/lessons.js`, match each collection entry to a rōmaji
  spelling in the glossary. Use `lookup` to disambiguate homonyms. Add
  its kana to `readings` and an MP3 to `assets/audio/`. Use the lowercase
  rōmaji without macrons, with separators converted to hyphens, e.g.
  `Chūdan-zuki` → `chudan-zuki.mp3`. The player requests one clip at a time
  and uses 0.7× playback for Slow. No installed Japanese voice is required.
  The bundled clips were synthesized using Open JTalk 1.11 with the
  [NIT ATR503 M001 voice](https://open-jtalk.sourceforge.net/) v1.05
  ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), trimmed,
  normalized and encoded as mono MP3. See the credits in `docs/play.html`.
  An instructor can replace any recording using the same filename.
- Add translated diagram notes and word parts in English, Swedish and
  Chinese. Compound words must end in the matching Japanese suffix and
  have a unique first part within their family.
- Edit `assets/play/diagrams.js` for SVG shapes, callouts and footprints.
  Coordinates are relative to a 480 × 400 view. Footprints illustrate
  relative positions only. The level bands are approximate.
- Model selection applies to the body map, target levels, equipment and
  their quizzes. It defaults to Female and is saved as `wado-play/model`
  in local storage when available. Model assets in `assets/play/models/`
  are unmarked square WebPs (1254 × 1254) with matching JPEG fallbacks
  for failed downloads or decoding. Front and back views share
  the same scale. The overlay uses a centered 400 × 400 image with a
  40-unit left inset. Check both models' anchors and equipment outlines
  in `diagrams.js` if replacing artwork.
- Check new diagrams, readings and video references with an instructor.
  External demos are plain links in `docs/play.html` based on the
  [Longmont Wado-Kai library](https://longmontwadokai.com/wp/kata-and-basics-videos-kneehigh/).
  Stance names can be compared with the
  [Spruce Grove Wado-Kai glossary](https://www.sprucegrovekarate.ca/karate-terminology.html).

### Vocabulary table pronunciation

The glossary, Quick Reference and Kyu syllabus tables share the MP3s in
`assets/audio/`. The speaker follows the first visible language. Selecting
**Slow audio** sets playback to 0.7× and saves the preference in the browser.

For a new row, use the Romaji cell to name its MP3. Remove `[M]` and trailing
parentheses with their contents, strip macrons, lowercase the letters and
replace each run of separators with a hyphen. For example, `Maegeri Ch [M]`
uses `maegeri-ch.mp3`. Record the full phrase, pronouncing Ch, J and G as
Chūdan, Jōdan and Gedan, with a pause at each arrow. In Quick Reference
comparisons, each of the two terms gets its own clip.

### Browser checks

For optional smoke tests, install Python Playwright and its Chromium
browser, then run the following against a local Jekyll preview. Set
`CHROMIUM` to an existing browser executable to use that instead.

```sh
python _tests/play.py http://localhost:4000/karate-wado-hej/
python _tests/vocab_audio.py http://localhost:4000/karate-wado-hej/
```
