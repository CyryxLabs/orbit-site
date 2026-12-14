/* Put live characters in the original tour frames. Coordinates are measured in source pixels.
   The phone switches pictures independently of the wide track. */
(function () {
  const desktop = {
    "55677": [["orion",224,782],["vega",224,922]],
    "4219f": [["vega",224,307],["lyra",224,578]]
  };
  const phone = {
    f3edd: [["orion",72,998],["vega",72,1184]],
    "068d6": [["orion",72,334],["vega",72,520],["lyra",72,840]],
    d9df4: [["lyra",72,174]], fafeb: [["lyra",72,174]], "72f3e": [["lyra",72,238]]
  };
  const key = url => /scene-(\w{5})/.exec(url)?.[1];
  function mount(parent, frame, width, height, size, mode, index) {
    if (!parent || !frame) return;
    for (const [name,x,y] of frame) {
      const slot = document.createElement("span");
      slot.className = "tour-avatar " + mode;
      slot.ariaHidden = "true";
      slot.style.left = x / width * 100 + "%";
      slot.style.top = y / height * 100 + "%";
      slot.style.width = size / width * 100 + "%";
      const actor = OrbiSprites.make(name, {amp:.018,delay:0,reflection:false});
      slot.appendChild(actor.el);
      parent.appendChild(slot);
      if (index != null) {
        const image = parent.children[index];
        const refresh = () => { slot.hidden = image.hidden; };
        new MutationObserver(refresh).observe(image,{attributes:true,attributeFilter:["hidden"]});
        refresh();
      }
      OrbiSprites.watch(slot);
    }
  }
  function start() {
    document.querySelectorAll(".walk__frame").forEach(frame => {
      mount(frame,[["argo",65,846],["nova",65,934]],2200,1280,57,"tour-wide tour-rail");
      mount(frame,desktop[key(frame.querySelector("img").src)],2200,1280,118,"tour-wide");
      mount(frame,phone[key(frame.querySelector("source")?.srcset)],780,1540,118,"tour-narrow");
    });
    document.querySelectorAll(".c-phone > img").forEach((img,index) => {
      mount(img.parentNode,phone[key(img.src)],780,1540,118,"tour-side",index);
    });
    mount(document.querySelector("#otour-people .otour-scene"), [["argo",48,634]],1710,894,42,"tour-rail");
    mount(document.querySelector("#otour-people .otour-scene"),
      [["argo",321,410],["nova",707,410],["orion",1099,410],["vega",1491,410]],1710,894,182,"tour-team");
    OrbiSprites.sync();
  }
  if (window.OrbiSprites) OrbiSprites.load().then(start);
})();