"""Browser smoke test. Pass the built site root URL, including any base path."""
import os
import sys
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright


def quiz(page):
    # Complete every round with a deliberate miss, then review that question.
    page.evaluate("""() => {
      const check = (ok, message) => {if (!ok) throw Error(message)}
      const original = deck
      check(original.length===10, 'round size')
      original.forEach(({title,cells},i)=>{
        if(mode==='belts') check(title===belt.value, 'other grade in deck')
        const options = [...choices.children]
        check(new Set(options.map(b=>b.textContent)).size===4, 'four distinct options')
        const answer = cells[mode==='words'?language.value:0]
        const chosen = options.find(b=>(b.textContent===answer)===(i!==0))
        chosen.click()
        check(options.every(b=>b.disabled),'answers locked')
        check(choices.querySelector('.correct').textContent===answer,'wrong answer key')
        check(document.body.scrollWidth<=innerWidth,'horizontal overflow')
        actions.lastChild.click()
      })
      check(document.querySelector('#card').textContent==='9 / 10','score')
      actions.firstChild.click()
      check(deck.length===1 && original[0]===deck[0],'review')
    }""")


def test_play(browser, root):
    errors = []
    page = browser.new_page(reduced_motion="reduce", viewport={"width": 350, "height": 800})
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(urljoin(root, "docs/basics/kyu-grading/"))
    links = page.locator('a[href*="/play/?kyu="]')
    assert links.count() == 8
    links.first.click()
    assert page.locator("#belt").input_value().startswith("8 Kyu")
    for lang in ("1", "2", "4"):
        page.select_option("#language", lang)
        for level in range(8):
            page.select_option("#belt", index=level)
            assert page.locator("#syllabus").get_attribute("href").endswith(f"/{8-level}-kyu/")
            quiz(page)
    page.reload()
    assert "9/10" in page.inner_text("#record")
    page.click("#explore")
    page.evaluate("""() => {
      if(library.length!==Object.keys(poses).length) throw Error('missing movement')
      for (const move of Object.values(poses)) {
        if(move.frames.length!==move.cues.length || move.cues.some(c=>!translations[c]))
          throw Error('missing stage or translation')
      }
    }""")
    for i in range(page.locator("#technique option").count()):
        page.select_option("#technique", index=i)
        page.locator("#steps button").nth(1).click()
        assert page.input_value("#timeline") == "1"
    assert page.evaluate("""() => [...document.querySelectorAll('#controls button')].every(
      button=>button.scrollWidth<=button.clientWidth)""")
    page.evaluate("""() => {
      if(lessons.size!==9) throw Error('missing belt')
      for (const [grade,rows] of lessons) {
        if (!grade) continue
        if (!rows.some(row=>row.clips.length>1)) throw Error('missing combination')
        for (const {cells,clips} of rows) {
          if (cells.some(cell=>cell.split('→').length!==clips.length)) throw Error(cells[0])
          for (const clip of clips) {
            if (clip.frames.length!==clip.cues.length || clip.cues.some(c=>!translations[c]))
              throw Error('missing cue '+cells[0])
            for(let t=0;t<=clip.frames.length-1;t+=.5) draw(clip,t)
          }
        }
      }
    }""")
    page.select_option("#collection", index=1)
    page.select_option("#technique", "Maegeri Ch → Gyakuzuki Ch")
    page.click("#playAll")
    page.wait_for_function("clipIndex===1", timeout=10000)
    page.click("#playAll")
    assert page.evaluate("!sequencePlaying && movement==='Gyakuzuki Ch'")
    page.locator("#clips button").first.click()
    assert page.evaluate("movement==='Maegeri Ch'")
    page.click("#practice")
    assert page.evaluate("mode==='belts' && belt.selectedIndex===0")
    page.evaluate("""() => {
      deck[0]=pool.find(t=>t.cells[0]==='Maegeri Ch → Gyakuzuki Ch')
      render()
      choices.firstChild.click()
      const before=score
      document.querySelector('#reviewClips button').click()
      if (before!==score || movement!=='Maegeri Ch' || index!==0) throw Error('review')
      actions.lastChild.click()
      if (index!==1 || score!==before) throw Error('lost quiz progress')
    }""")
    page.click("#moves")
    quiz(page)
    page.click("#words")
    quiz(page)
    page.click("#study")
    page.locator("#actions button").click()
    assert page.inner_text("#question") == page.evaluate("deck[index].cells[language.value]")
    page.set_viewport_size({"width": 1280, "height": 900})
    page.click("#explore")
    page.click("#speed")
    page.click("#replay")
    page.wait_for_function("position>0.1")
    page.click("#replay")
    frozen = page.input_value("#timeline")
    page.wait_for_timeout(100)
    assert frozen == page.input_value("#timeline")
    page.click("#replay")
    page.wait_for_function("old => position>Number(old)", arg=frozen)
    page.set_viewport_size({"width": 350, "height": 750})
    page.goto(urljoin(root, "play/?move=Kiba-dachi"))
    assert page.evaluate("movement==='Kiba-dachi' && activeMove.view==='front'")
    page.goto(urljoin(root, "play/?grade=1&combination=1"))
    assert page.locator("#clips button").count() == 5
    assert page.evaluate("""() => {
      const scene=document.querySelector('.scene').getBoundingClientRect()
      return ['canvas','#controls'].every(selector=>{
        const area=document.querySelector(selector).getBoundingClientRect()
        return area.left>=scene.left && area.right<=scene.right
      })
    }""")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for base in sys.argv[1:]:
            test_play(browser, base.rstrip("/") + "/")
            print("Passed", base)
