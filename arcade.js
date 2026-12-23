(()=>{
const wrap=document.createElement('section')
wrap.style='font:14px system-ui;color:#a9bad5;line-height:1.8;margin:22px 0'
wrap.innerHTML='<p id="submit" hidden></p><a href="./index.html">Colombo Rush</a>　<a href="./skystrike.html">Sky Strike</a>　<a href="./snake.html">Grid Snake</a>　<a href="./lobby.html">Leaderboard & profile ↗</a>'
document.querySelector('main').append(wrap)
window.resultLink=(game,score)=>{
const s=wrap.querySelector('#submit')
s.hidden=!score
const a=document.createElement('a')
a.href='https://github.com/IsiraDilum/IsiraDilum/issues/new?title='+encodeURIComponent('[Arcade] '+game+' '+score)+'&body='+encodeURIComponent('My score in '+game+' is '+score+'. I want this public score on the community leaderboard.')
a.innerText='Share '+score+' on GitHub ↗'
a.target='_blank';a.rel='noopener'
s.replaceChildren(a,' · Optional. Submit the public issue to enter the leaderboard.')
}
})()
