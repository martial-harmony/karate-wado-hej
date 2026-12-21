"""Browser smoke test. Pass the built site root URL, including any base path."""
import os
import sys
from urllib.parse import urljoin, urlsplit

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


def check_models(page):
    def select(model, view="front"):
        page.click(f'[data-model="{model}"]')
        img = page.locator("#diagram img")
        img.evaluate("img => img.decode()")
        assert urlsplit(img.get_attribute("src")).path.endswith(f"/models/{model}-{view}.webp")
        assert page.locator("#models [aria-pressed=true]").get_attribute("data-model") == model

    page.click("#explore")
    for tag, attr in (("script[src]", "src"), ('link[rel="stylesheet"]', "href")):
        for node in page.locator(tag).all():
            assert urlsplit(node.get_attribute(attr)).query.startswith("v=")
    # A browser that cannot decode WebP should still display the same view.
    page.route("**/models/*.webp*", lambda route: route.abort())
    page.click('[data-model="female"]')
    page.wait_for_function("""() => {
      const img = document.querySelector('#diagram img')
      return img.src.includes('female-front.jpg') && img.naturalWidth > 0
    }""")
    page.unroute("**/models/*.webp*")
    page.click('[data-name="Chūdan"]')
    select("male")
    assert page.input_value("#term") == "Chūdan"
    page.click("#body")
    page.click('[data-name="Kata"]')
    page.get_by_role("button", name="Back", exact=True).click()
    select("female", "back")
    assert page.input_value("#term") == "Kata"
    page.click("#practice button")
    prompt = page.inner_text("#question")
    select("male", "back")
    assert page.inner_text("#question") == prompt
    page.locator("#diagram .pin").first.click()
    stats = page.inner_text("#stats")
    select("female", "back")
    assert page.inner_text("#stats") == stats
    assert page.locator("#diagram .pin:enabled").count() == 0
    assert page.locator("#diagram .correct").count() == 1
    page.click("#back")
    page.click("#explore")
    page.get_by_role("button", name="Equipment").click()
    select("female")
    page.click("#practice button")
    select("male")
    assert page.locator("#choices button").count() == 2
    page.reload()
    page.click("#explore")
    assert page.locator("#models [aria-pressed=true]").get_attribute("data-model") == "male"
    page.get_by_role("button", name="Directions", exact=True).click()
    assert page.locator("#models").is_hidden()
    page.get_by_role("button", name="Target levels").click()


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
    check_models(page)
    page.click("#words")
    quiz(page)
    page.click("#study")
    page.locator("#actions button").click()
    assert page.inner_text("#question") == page.evaluate("deck[index].cells[language.value]")
    page.click("#explore")
    page.click('[data-name="Gedan"]')
    assert page.input_value("#term") == "Gedan"
    page.click("#body")
    page.click('[data-name="Kata"]')
    assert page.inner_text("#definition span") == "肩"
    page.click("#builder")
    assert page.inner_text(".compound span >> nth=1") == "蹴り"
    page.click("#next")
    assert page.input_value("#term") == "Yoko-geri"
    page.click("#listen")
    # Decode every MP3 through its actual Pages URL, including the base path.
    page.evaluate("""async () => {
      const ctx = new AudioContext()
      const urls = Object.keys(readings).map(clipURL)
      if(new Set(urls).size!==urls.length) throw Error('clip name collision')
      for(const url of urls) {
        const response = await fetch(url)
        if(!response.ok) throw Error(url)
        const clip = await ctx.decodeAudioData(await response.arrayBuffer())
        if(clip.duration<.25 || !clip.getChannelData(0).some(x=>Math.abs(x)>.05))
          throw Error('short or silent: '+url)
      }
      await ctx.close()
    }""")
    page.click("#say")
    page.wait_for_function("player.currentTime>0 && player.playbackRate===1")
    assert page.locator("#pronunciation").get_attribute("src").endswith("/audio/rei.mp3")
    page.click("#slow")
    page.wait_for_function("player.currentTime>0 && player.playbackRate===.7")
    page.click("#practice button")
    page.wait_for_function("player.currentTime>0 && player.playbackRate===1")
    assert page.evaluate("player.getAttribute('src')===clipURL(deck[0].cells[0])")
    page.click("#reading")
    assert page.evaluate("$('#card').textContent.includes(deck[0].cells[0])")
    page.click("#back")
    page.route("**/audio/hajime.mp3", lambda route: route.abort())
    page.click("#next")
    page.click("#say")
    page.wait_for_function("$('#voiceInfo').textContent.includes('unavailable')")
    page.unroute("**/audio/hajime.mp3")
    page.click("#say")
    page.wait_for_function("player.currentTime>0 && !player.error")
    for lang in ("1", "2", "4"):
        page.select_option("#language", lang)
        page.evaluate("""() => {
          const check=(ok,message)=>{if(!ok) throw Error(message+' '+mode+' '+group)}
          for(const [id,groups] of Object.entries(collections)){
            start(id)
            for(const [key,names] of Object.entries(groups)){
              const selectGroup=[...$('#groups').children].find(b=>b.textContent===key)
              selectGroup.click()
              for(const name of names){
                choose(name)
                check(readings[name] && $('#term').value===name,'lesson data')
                check(!$('#definition').textContent.includes('undefined'),'translations')
                check(document.body.scrollWidth<=innerWidth,'overflow')
              }
              $('#practice button').click()
              const first=deck[0]
              const n=deck.length
              for(let i=0;i<n;i++){
                const cells=deck[i].cells
                const answer=id==='listen'?cells[language.value]:id==='builder'?cells[0].split('-')[0]:cells[0]
                const options=[...document.querySelectorAll(id==='body'?'#diagram button':'#choices button')]
                const match=b=>(b.dataset.name||b.textContent)===answer
                check(options.filter(match).length===1 && options.length>=2,'answer')
                options.find(b=>match(b)===(i!==0)).click()
                check(options.every(b=>b.disabled),'lock')
                check(options.find(match).classList.contains('correct'),'key')
                actions.lastChild.click()
              }
              check(score===n-1,'score')
              actions.firstChild.click()
              check(deck.length===1 && deck[0]===first,'review')
              $('#back').click()
              check($('#term').value===names.at(-1),'restore')
            }
          }
        }""")
    page.set_viewport_size({"width": 1280, "height": 900})
    page.click("#body")
    assert page.locator("#diagram svg").is_visible()
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for base in sys.argv[1:]:
            test_play(browser, base.rstrip("/") + "/")
            print("Passed", base)
