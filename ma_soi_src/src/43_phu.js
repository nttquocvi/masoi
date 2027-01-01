setInterval(()=>{const p=document.getElementById('cgbox'),t=document.getElementById('phase');
document.body.classList.toggle('picking',!!p&&p.style.display!=='none');
document.body.classList.toggle('night0',!!t&&t.textContent.includes('☀'))},150)