// Horizontal scroll: pin section and translate track while scrolling
const track = document.getElementById('hTrack');
const spacer = document.getElementById('hSpacer');
const panels = [...document.querySelectorAll('.panel')];

function setSizes(){
  // width of all panels side-by-side
  const totalW = panels.length * window.innerWidth;
  // vertical scroll distance needed to traverse horizontally
  // add viewport height so the last panel rests before unpin
  const scrollW = totalW - window.innerWidth + window.innerHeight;
  spacer.style.height = `${scrollW}px`;
}
setSizes();
addEventListener('resize', setSizes);

// Drive horizontal with vertical progress
addEventListener('scroll', () => {
  const hSection = document.getElementById('horizontal');
  const rect = hSection.getBoundingClientRect();
  // When the sticky viewport fills the screen, rect.top <= 0 <= rect.bottom - vh
  const start = rect.top;                 // negative as we scroll past
  const end = rect.bottom - window.innerHeight; // positive while sticky is active
  // progress 0..1 across sticky duration
  const progress = Math.min(1, Math.max(0, -start / Math.max(1, end)));
  const totalX = panels.length * window.innerWidth - window.innerWidth;
  track.style.transform = `translate3d(${-totalX * progress}px,0,0)`;
}, {passive:true});
