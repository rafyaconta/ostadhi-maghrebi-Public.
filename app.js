const $=id=>document.getElementById(id);
const load=(k)=>{try{return JSON.parse(localStorage.getItem("ostadhi_"+k)||"[]")}catch{return []}};
const save=(k,v)=>localStorage.setItem("ostadhi_"+k,JSON.stringify(v));
let students=load("students"), attendance=load("attendance"), lessons=load("lessons"), grades=load("grades");
const today=new Date().toISOString().slice(0,10);
$("attendanceDate").value=today;$("lessonDate").value=today;
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function show(page){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===page));document.querySelectorAll(".navbtn").forEach(x=>x.classList.toggle("active",x.dataset.page===page))}
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>show(b.dataset.page));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go));
function render(){
 $("studentCount").textContent=students.length;$("studentTotal").textContent=students.length+" تلميذ(ة)";
 $("lessonCount").textContent=lessons.length;$("gradeCount").textContent=grades.length;
 $("studentsBody").innerHTML=students.length?students.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(s.name)}</td><td>${esc(s.level)}</td><td><button class="delete" data-del-student="${s.id}">حذف</button></td></tr>`).join(""):`<tr><td colspan="4" class="empty">لا توجد أسماء بعد.</td></tr>`;
 const opts=students.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("");
 $("attendanceStudent").innerHTML=opts||'<option value="">أضف التلاميذ أولاً</option>';$("gradeStudent").innerHTML=opts||'<option value="">أضف التلاميذ أولاً</option>';
 $("attendanceBody").innerHTML=attendance.length?attendance.slice().reverse().map(a=>`<tr><td>${esc(a.date)}</td><td>${esc(a.name)}</td><td><button class="delete" data-del-att="${a.id}">حذف</button></td></tr>`).join(""):`<tr><td colspan="3" class="empty">لا توجد غيابات مسجلة.</td></tr>`;
 $("lessonsList").innerHTML=lessons.length?lessons.slice().reverse().map(l=>`<article class="lesson-card"><div><strong>${esc(l.subject)} · ${esc(l.level)}</strong><small>${esc(l.date)} — ${esc(l.time)}<br>${esc(l.topic)}</small></div><button class="delete" data-del-lesson="${l.id}">حذف</button></article>`).join(""):'<p class="empty">لا توجد حصص مسجلة.</p>';
 $("gradesBody").innerHTML=grades.length?grades.map(g=>`<tr><td>${esc(g.name)}</td><td>${esc(g.subject)}</td><td>${esc(g.value)}/20</td><td><button class="delete" data-del-grade="${g.id}">حذف</button></td></tr>`).join(""):`<tr><td colspan="4" class="empty">لا توجد نقط مسجلة.</td></tr>`;
}
$("studentForm").onsubmit=e=>{e.preventDefault();students.push({id:Date.now(),name:$("studentName").value.trim(),level:$("studentLevel").value});save("students",students);e.target.reset();render()};
$("markAbsent").onclick=()=>{let id=Number($("attendanceStudent").value),s=students.find(x=>x.id===id);if(!s)return alert("أضف تلميذاً أولاً.");let date=$("attendanceDate").value;if(!date)return alert("اختر التاريخ.");if(attendance.some(a=>a.studentId===id&&a.date===date))return alert("هذا الغياب مسجل من قبل.");attendance.push({id:Date.now(),studentId:id,name:s.name,date});save("attendance",attendance);render()};
$("lessonForm").onsubmit=e=>{e.preventDefault();lessons.push({id:Date.now(),date:$("lessonDate").value,time:$("lessonTime").value.trim(),level:$("lessonLevel").value,subject:$("lessonSubject").value.trim(),topic:$("lessonTopic").value.trim()});save("lessons",lessons);e.target.reset();$("lessonDate").value=today;render()};
$("gradeForm").onsubmit=e=>{e.preventDefault();let s=students.find(x=>x.id===Number($("gradeStudent").value));if(!s)return alert("أضف تلميذاً أولاً.");grades.push({id:Date.now(),studentId:s.id,name:s.name,subject:$("gradeSubject").value.trim(),value:$("gradeValue").value});save("grades",grades);e.target.reset();render()};
document.addEventListener("click",e=>{let d=e.target.dataset;if(d.delStudent){students=students.filter(x=>x.id!=d.delStudent);save("students",students);render()}if(d.delAtt){attendance=attendance.filter(x=>x.id!=d.delAtt);save("attendance",attendance);render()}if(d.delLesson){lessons=lessons.filter(x=>x.id!=d.delLesson);save("lessons",lessons);render()}if(d.delGrade){grades=grades.filter(x=>x.id!=d.delGrade);save("grades",grades);render()}});
$("exportStudents").onclick=()=>{let rows=[["الاسم الكامل","المستوى"],...students.map(s=>[s.name,s.level])];let csv="\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="لوائح-التلاميذ.csv";a.click();URL.revokeObjectURL(a.href)};
if("serviceWorker" in navigator && location.protocol!=="file:"){navigator.serviceWorker.register("./sw.js").catch(()=>{})}
render();