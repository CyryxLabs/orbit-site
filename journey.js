/* Make the recorded workflow navigable without introducing a second video player. */
(function () {
  "use strict";
  const find = (s) => document.querySelector(s);
  const film = find("#demo [data-demo]");
  if (film) {
    const video = film.querySelector("video");
    const steps = Array.from(document.querySelectorAll("#demo .job__steps li"));
    const times = film.dataset.steps.split(",").map(Number);
    let pending = null;
    const sync = () => {
      steps.forEach((row) => {
        if (row.classList.contains("is-on")) row.firstElementChild.setAttribute("aria-current","step");
        else row.firstElementChild.removeAttribute("aria-current");
      });
    };
    function seek() {
      if (pending === null || video.readyState < 1) return;
      video.currentTime = Math.min(pending, Math.max(0,video.duration-0.1));
      pending = null;
    }
    steps.forEach((row,i) => {
      const label = row.querySelector("b");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label.textContent;
      button.setAttribute("aria-label",label.textContent + ", jump to " + times[i] + " seconds");
      label.replaceWith(button);
      button.addEventListener("click", () => {
        pending = times[i];
        if (!video.getAttribute("src") || video.paused) film.querySelector("[data-pp]").click();
        seek();
        if (film.getBoundingClientRect().top < 60 || film.getBoundingClientRect().bottom > innerHeight) {
          film.scrollIntoView({block:"center",behavior:"instant"});
        }
      });
    });
    video.addEventListener("loadedmetadata",seek);
    video.addEventListener("timeupdate",sync);
    sync();
    const expand = document.createElement("button");
    expand.type="button";
    expand.className="movie-size";
    expand.textContent="Full screen";
    if (video.requestFullscreen || video.webkitEnterFullscreen) {
      expand.addEventListener("click",async () => {
        video.controls=true;
        try {
          if (video.requestFullscreen) await video.requestFullscreen();
          else video.webkitEnterFullscreen();
        } catch (_) {
          video.controls=false;
          film.classList.toggle("is-large");
          expand.textContent=film.classList.contains("is-large")?"Original size":"Full screen";
        }
      });
      document.addEventListener("fullscreenchange",()=> { if(!document.fullscreenElement)video.controls=false; });
      video.addEventListener("webkitendfullscreen",()=> {video.controls=false;});
      film.append(expand);
    }
  }

  const cases = [
    ["What still needs me before Friday’s client call?", "A list of open tasks, owners and pending approvals.", "Decide what to unblock first."],
    ["Find out why the client’s checkout fails on mobile.", "A proposed code change and the test results.", "Review the change before merging."],
    ["Compare project spend with the approved budget.", "A breakdown of variances and invoices to check.", "Confirm which items need follow-up."],
    ["Compare venues for our client’s next event.", "A one-page recommendation and a draft email.", "Review the report and approve the email."],
    ["Turn client feedback into a sprint plan.", "Prioritized tasks with suggested acceptance criteria.", "Choose what goes into this sprint."],
    ["Help a customer who received the wrong order.", "A proposed reply based on the return policy.", "Check the remedy before sending."],
    ["Check which client files are missing for launch.", "A checklist and a draft follow-up for each owner.", "Choose who should receive a reminder."]
  ];
  const pick = find("#crew-pick");
  if (pick) {
    const show = () => {
      const current=pick.querySelector('[aria-checked="true"]');
      if(!current || !cases[current.dataset.i]) return;
      const [request,result,review] = cases[current.dataset.i];
      find("#case-ask").textContent=request;
      find("#case-out").textContent=result;
      find("#case-review").textContent=review;
      find(".handoff").hidden=false;
    };
    new MutationObserver(show).observe(pick,{subtree:true,attributes:true,attributeFilter:["aria-checked"]});
    show();
  }

  // Base plan amounts are read from the existing monthly and yearly cards.
  const seats=find("#seats"), bill=find(".bill");
  const prices=Array.from(document.querySelectorAll("#pricing .plan [data-m][data-y]"));
  if(seats && bill && prices.length===3){
    function estimate(){
      const n=Number(seats.value);
      const idx=n===1?0:n<=15?1:2;
      const plan=prices[idx].closest(".plan");
      const name=plan.querySelector("h3").textContent;
      const year=bill.dataset.on==="y";
      const price=Number(prices[idx].dataset[year?"y":"m"]);
      const extra=Math.max(0,n-[1,10,25][idx]);
      const total=price+4*extra;
      find("#seat-total").textContent=n;
      seats.setAttribute("aria-valuetext",n+(n===1?" person":" people"));
      find("#quote").textContent=name+" · $"+total+(year?" / mo equivalent":" / month");
      find("#quote-detail").textContent=(year?"$"+(price*12)+" annual plan":"$"+price+" monthly plan")+
        (extra?" + "+extra+" extra seat"+(extra===1?"":"s")+" at $4 each per month.":". All "+n+(n===1?" seat included.":" seats included."))+" AI billed separately.";
      prices.forEach((el,i)=>el.closest(".plan").classList.toggle("plan--estimate",i===idx));
    }
    new MutationObserver(estimate).observe(bill,{attributes:true,attributeFilter:["data-on"]});
    seats.addEventListener("input",estimate);
    estimate();
    find(".estimate").hidden=false;
  }
  function revealTarget(){
    const box=find(".business");
    if(location.hash==="#partners" && box){
      box.open=true;
      find("#partners").scrollIntoView();
    }
  }
  addEventListener("hashchange",revealTarget);
  revealTarget();
})();
