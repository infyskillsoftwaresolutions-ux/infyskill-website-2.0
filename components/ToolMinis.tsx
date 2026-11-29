import Image from 'next/image';

/* Mini previews of the three student tools, drawn with HTML/CSS (sharp at any size, no images). */

export function ResumeMini() {
  return (
    <div className="st-mini st-mini-resume tm" aria-hidden="true">
      <div className="tm-paper">
        <div className="tm-rhead">
          <b>V. Samara Simha Reddy</b>
          <span>Director &amp; CEO, InfySkill EduTech</span>
          <small>info@infyskill.in · +91 90800 87187 · Visakhapatnam</small>
        </div>
        <div className="tm-rcols">
          <div className="tm-rside">
            <em>Skills</em>
            <span className="tm-pill">Leadership</span>
            <span className="tm-pill">Training</span>
            <span className="tm-pill">Python</span>
            <span className="tm-pill">Placements</span>
            <em>Highlights</em>
            <p><b>15,000+</b>students trained</p>
            <p><b>20+</b>partner colleges</p>
          </div>
          <div className="tm-rmain">
            <em>Summary</em>
            <i /><i className="s" />
            <em>Experience</em>
            <p><b>InfySkill EduTech Pvt. Ltd.</b>Director &amp; CEO</p>
            <i className="s" />
            <em>Products</em>
            <p><b>InfyTrak · InfyQuiz</b>Assessment &amp; quiz platforms</p>
            
          </div>
        </div>
      </div>
      <div className="tm-score">
        <span className="tm-ring"><b>92</b></span>
        <span><b>Strong resume</b><small>ATS-friendly ✓</small></span>
      </div>
    </div>
  );
}

export function PortfolioMini() {
  return (
    <div className="st-mini st-mini-portfolio tm" aria-hidden="true">
      <div className="tm-browser">
        <div className="tm-bar"><span /><span /><span /><i>🔒 samarasimhareddy.github.io</i></div>
        <div className="tm-site">
          <div className="tm-nav"><b>Samara<span>.</span></b><span>Work</span><span>About</span><span>Contact</span></div>
          <div className="tm-hero">
            <div>
              <small>Hi, I&apos;m</small>
              <b>Samara Simha Reddy</b>
              <span>Director &amp; CEO, InfySkill. Helping students make their college years count.</span>
              <div className="tm-btns"><em>Contact me</em><em className="o">Resume</em></div>
            </div>
            <div className="tm-avatar"><Image src="/images/simhaReddy.jpeg" alt="V. Samara Simha Reddy" width={120} height={120} /></div>
          </div>
          <div className="tm-projects">
            <div><span className="t1" /><b>InfySkill Academy</b></div>
            <div><span className="t2" /><b>InfyTrak</b></div>
            <div><span className="t3" /><b>InfyQuiz</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CodeMini() {
  return (
    <div className="st-mini st-mini-code tm" aria-hidden="true">
      <div className="tm-ide">
        <div className="tm-ide-bar">
          <span className="tm-lang">Py</span><i>infyskill.py</i>
          <span className="tm-run">▶ Run</span>
        </div>
        <div className="tm-code">
          <div><u>1</u>brand = <span className="s">&quot;InfySkill&quot;</span></div>
          <div><u>2</u>steps = [<span className="s">&quot;Learn&quot;</span>, <span className="s">&quot;Intern&quot;</span>, <span className="s">&quot;Placed&quot;</span>]</div>
          <div><u>3</u></div>
          <div><u>4</u><span className="k">for</span> s <span className="k">in</span> steps:</div>
          <div><u>5</u>    <span className="f">print</span>(brand, <span className="s">&quot;→&quot;</span>, s)<span className="tm-caret" /></div>
        </div>
        <div className="tm-out">
          <div className="tm-out-h"><span>Output</span><em>✓ Ran in 0.04s</em></div>
          <div>InfySkill → Learn</div>
          <div>InfySkill → Intern</div>
          <div>InfySkill → Placed</div>
        </div>
      </div>
      <div className="tm-langs"><span>Python</span><span>Java</span><span>C</span><span>C++</span><span>JS</span></div>
    </div>
  );
}
