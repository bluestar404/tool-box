javascript:(function(){
  if(document.getElementById('myCustomControlPanel')) return;

  const storageKey = "__myVideoDurations";

  // ===== Helpers =====
  function formatTime(sec) {
    if (!isFinite(sec) || sec == null) return "0:00:00";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    return `${h}:${m.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}`;
  }
  function hmsToSeconds(str) {
    const parts = str.split(":").map(Number);
    if (parts.length === 3) return parts[0]*3600+parts[1]*60+parts[2];
    if (parts.length === 2) return parts[0]*60+parts[1];
    return Number(str)||0;
  }
  function getDuration() {
    const vid=document.querySelector("video");
    if(vid && isFinite(vid.duration) && vid.duration>0){
      return Math.round(vid.duration);
    }
    const t=document.querySelector(".bottom .columns .column:first-child b.text-light");
    if(t){
      const txt=t.textContent.trim();
      const parts=txt.split("/");
      if(parts.length===2) return hmsToSeconds(parts[1].trim());
    }
    return null;
  }
  function loadList(){
    try{return JSON.parse(localStorage.getItem(storageKey)||"[]");}catch(e){return [];}
  }
  function saveList(arr){localStorage.setItem(storageKey,JSON.stringify(arr));}

  // ===== Actions =====
  function triggerNext(){
    const originalBtn=document.getElementById("nextCourseItemBtn");
    if(originalBtn){originalBtn.click();console.log("Original button clicked!");}
    else{console.log("Original button NOT found!");}
  }
  function saveDuration(){
    const dur=getDuration();
    if(!dur){console.log("No duration found"); return;}
    const arr=loadList(); arr.push(dur); saveList(arr);
    updateInfo();
    console.log("Saved duration: "+formatTime(dur)); // logs in console instead of popup
  }
  function exportDurations(){
    const arr=loadList();
    if(!arr.length){console.log("No durations saved"); return;}
    const text=arr.map(d=>formatTime(d)).join(",");
    const blob=new Blob([text],{type:"text/plain"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url; a.download="video_durations.txt";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }
  function clearList(){
    if(!confirm("Clear saved durations?")) return;
    localStorage.removeItem(storageKey);
    updateInfo();
  }
  function showTotal(){
    const arr=loadList();
    const sum=arr.reduce((a,b)=>a+b,0);
    console.log("Total duration: "+formatTime(sum));
  }
  function updateInfo(){
    const arr=loadList();
    const sum=arr.reduce((a,b)=>a+b,0);
    info.textContent="Saved: "+arr.length+" | Total: "+formatTime(sum);
  }

  // ===== UI =====
  const panel=document.createElement("div");
  panel.id="myCustomControlPanel";
  Object.assign(panel.style,{
    position:"fixed",bottom:"20px",right:"20px",zIndex:99999,
    background:"rgba(0,0,0,0.85)",padding:"10px",borderRadius:"8px",color:"white",
    fontFamily:"Arial",fontSize:"13px",boxShadow:"0 4px 8px rgba(0,0,0,0.3)"
  });

  const makeBtn=(label,fn)=>{
    const b=document.createElement("button");
    b.textContent=label;
    Object.assign(b.style,{
      display:"block",margin:"4px 0",padding:"6px 10px",width:"100%",
      background:"#4CAF50",color:"white",border:"none",borderRadius:"4px",cursor:"pointer"
    });
    b.onclick=fn; return b;
  };

  const info=document.createElement("div"); info.style.marginBottom="6px";
  panel.appendChild(info);

  panel.appendChild(makeBtn("Trigger",triggerNext));
  panel.appendChild(makeBtn("Save Duration",saveDuration));
  panel.appendChild(makeBtn("Export",exportDurations));
  panel.appendChild(makeBtn("Clear List",clearList));
  panel.appendChild(makeBtn("Show Total",showTotal));

  document.body.appendChild(panel);
  updateInfo();
})();
