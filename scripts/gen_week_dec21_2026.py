#!/usr/bin/env python3
"""One-off generator for the December 21, 2026 weekly batch of 3 blog posts.

Run from the repo root: python3 scripts/gen_week_dec21_2026.py
It copies each post's cover, adds the 3 posts to the START of
scripts/posts_registry.json (skipping any slug already there), writes the
OG share JPGs, then renders each post to insights/<slug without blog->.html.
"""
import json
import os
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
from blog_template import render_post, build_sources_html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATE_ISO = "2026-12-21"
DATE_DISPLAY = "December 21, 2026"

POSTS = []

# ---------------------------------------------------------------------------
# POST 1 — Visa & Work Authorization (US): DOL prevailing wage final rule
# ---------------------------------------------------------------------------
slug1 = "blog-dol-h1b-prevailing-wage-final-rule-december-2026"
title1 = "The Labor Department's New H-1B Wage Rule, Explained: What Higher Prevailing Wages From February 9 Mean If You're on OPT"
body1 = """
      <p>On December 11, 2026, the U.S. Department of Labor published a final rule that raises the minimum wages employers must pay when they sponsor workers on H-1B, H-1B1, and E-3 visas, and when they file PERM labor certifications for EB-2 and EB-3 green cards. The new wage levels take effect on February 9, 2027, which is just before next spring's FY2028 H-1B cap season. If you're on OPT or STEM OPT and hoping an employer will sponsor you for H-1B, this is the most practical immigration change of the month, because it changes the salary a sponsoring employer has to offer. Growx Tech IT doesn't provide immigration or legal advice; this is a factual summary of a published rule and of how immigration law firms have described it, not guidance on your individual case.</p>

      <h2>What the rule actually changes</h2>
      <p>When an employer files a labor condition application (LCA) for an H-1B worker, it must pay at least the prevailing wage for that job in that area. Most employers take that number from the Labor Department's four wage levels, which are built on Bureau of Labor Statistics Occupational Employment and Wage Statistics (OEWS) data. The Labor Department says the method it used until now dated from 2005. The final rule moves every level higher on the wage distribution for the occupation and area:</p>
      <ul>
        <li><strong>Level I (entry):</strong> from the 17th percentile to the 34th percentile.</li>
        <li><strong>Level II (qualified):</strong> from the 34th to the 52nd percentile.</li>
        <li><strong>Level III (experienced):</strong> from the 50th to the 70th percentile.</li>
        <li><strong>Level IV (fully competent):</strong> from the 67th to the 88th percentile.</li>
      </ul>
      <p>Put simply, the old Level II wage is roughly where the new Level I floor now starts. According to Ogletree Deakins' summary, the criteria for deciding which level a job belongs to haven't changed; what changed is the pay attached to each level. The Labor Department received 1,322 public comments on its March 2026 proposal and adopted the text without changes.</p>

      <h2>The Labor Department's own numbers</h2>
      <p>In the rule, as summarized by Ogletree Deakins, the Labor Department estimates that LCA prevailing wages were on average nearly $19,000 lower than wages paid to U.S. workers in the same occupations and areas, and that the new levels will raise the average certified wage by about $14,000 a year. It puts the total transfer from employers to workers at up to $6.65 billion a year. Mayer Brown's summary adds that the department estimates about 80% of workers would fall below the new prevailing wage compared with the old calculation. These are the government's projections, not measured results, and how employers respond to them is the part nobody can see yet.</p>

      <h2>Who is covered, and from when</h2>
      <p>The rule applies to prevailing wage requests filed on or after February 9, 2027, and to LCAs filed on or after that date when the wage comes from OEWS data or when no prevailing wage determination was obtained before the effective date. Law firm summaries agree on three points that matter for people already in the system:</p>
      <ul>
        <li><strong>Approved filings stay approved.</strong> Previously approved prevailing wage determinations, PERM applications, and certified LCAs are not reopened.</li>
        <li><strong>New LCAs use the new levels.</strong> H-1B extensions, amendments, employer changes, and worksite changes that need a new LCA filed on or after February 9 must meet the higher wages. The Labor Department declined to carve out an exception for H-1B transfers.</li>
        <li><strong>There's no phase-in.</strong> The department turned down requests for a gradual rollout, later dates for small employers and universities, and grandfathering.</li>
      </ul>
      <p>Other wage sources still exist. Employers can still use a qualifying private wage survey, a collective bargaining agreement, or certain other government wage determinations instead of OEWS data, and the separate wage rules for higher education and certain research employers remain in place. Mayer Brown also notes that OEWS counts cash wages only, so equity, bonuses, and benefits don't count toward the required wage.</p>

      <div class="pullout">
        <p><strong>A common misreading: "every H-1B salary has to go up on February 9."</strong> That isn't what the rule says. An LCA that's already certified isn't revisited. The higher levels bite when a new filing is made on or after February 9, 2027: a new cap petition, a transfer to a new employer, an extension, or a change that needs a new LCA. That's why several law firms are advising employers to file pending extensions and wage requests before the effective date. Lawsuits are also possible; Mayer Brown points out that a similar 2020 wage rule was set aside in court, though no challenge to this rule had been reported in the sources we reviewed.</p>
        <span class="src">Mayer Brown (December 15, 2026) and Ogletree Deakins (December 11, 2026) summaries of the final rule</span>
      </div>

      <h2>Why this matters most for OPT and STEM OPT candidates</h2>
      <p>The rule doesn't change OPT or STEM OPT themselves. It changes what happens at the next step, when an employer decides whether to sponsor you for H-1B. Most people moving from OPT to their first H-1B are in early-career roles, and Level I is where the jump is largest in relative terms: the floor moves from roughly the bottom sixth of local pay for the occupation to roughly the bottom third. For a sponsoring employer, that raises the minimum cost of an entry-level H-1B hire.</p>
      <p>It also sits next to another rule you may already know about. Since February 27, 2026, USCIS has used a wage-weighted H-1B lottery: a registration is entered once if the offered wage meets Level I, twice for Level II, three times for Level III, and four times for Level IV, based on the highest OEWS wage level the offered salary meets or exceeds. Ogletree notes the new wage levels arrive "in time for the FY2028 H-1B registration period and lottery." The sources we reviewed don't spell out exactly how USCIS will match registrations to the new wage levels next season, so treat any claim about your exact lottery odds with care. What is clear is that the salary attached to each level is going up, so the same offer may sit at a lower level than it would have before.</p>

      <h2>What to actually do with this</h2>
      <ul>
        <li><strong>Ask the right question early.</strong> If an employer has said it's willing to sponsor, it's reasonable to ask whether its immigration counsel has reviewed the February 9 change for your role. You don't need to argue the wage math yourself.</li>
        <li><strong>Know your occupation's local pay.</strong> The four levels are tied to an occupation code and a work location, so the same title can carry a different floor in Phoenix than in San Jose. Salary research by location helps you see whether an offer is realistic for sponsorship.</li>
        <li><strong>Build the case for a higher level honestly.</strong> Employers assign levels based on the job's real requirements, not on wishful titles. Stronger, well-documented skills and experience help you qualify for roles that genuinely sit higher.</li>
        <li><strong>Use official and attorney sources for timing.</strong> FY2028 registration details come from USCIS, and your employer's attorney is the right person for your case, not a social media summary.</li>
      </ul>
      <p>None of this changes the part of the search you control: a resume that shows real, specific skills, a LinkedIn profile recruiters can find, and interview answers that make an employer want to invest in you. If you're on OPT or STEM OPT and want help making your profile stronger for the roles that sponsor, our <a href="/services">resume, LinkedIn, and interview prep services</a> are built for exactly that, and you can message us on WhatsApp or ask Charlie on the site to talk it through.</p>
"""
sources1 = [
    ("U.S. Department of Labor: US Department of Labor publishes final H-1B wage rule (news release, December 10, 2026)", "https://www.dol.gov/index.php/newsroom/releases/eta/eta20261210-1"),
    ("Ogletree Deakins: DOL Raises Prevailing Wage Levels for PERM, H-1B Visas, and Other Employment-Based Filings (December 11, 2026)", "https://ogletree.com/insights-resources/blog-posts/dol-raises-prevailing-wage-levels-for-perm-h-1b-visas-and-other-employment-based-filings/"),
    ("Mayer Brown: DOL Final Rule Raises H-1B, H-1B1, E-3, and PERM Prevailing Wage Levels (December 15, 2026)", "https://www.mayerbrown.com/en/insights/publications/2026/12/dol-final-rule-raises-h-1b-h-1b1-e-3-and-perm-prevailing-wage-levels"),
    ("Murthy Law Firm: DOL Issues Final Rule Increasing Prevailing Wage Levels for H1B, H1B1, E-3, and PERM (December 11, 2026)", "https://www.murthy.com/2026/12/11/newsflash-dol-issues-final-rule-increasing-prevailing-wage-levels-for-h1b-h1b1-e-3-and-perm/"),
    ("Duane Morris: DOL Final Prevailing Wage Rule Published, Setting Timeline for Filing Requests and Applications (December 14, 2026)", "https://www.duanemorris.com/alerts/dol_final_prevailing_wage_rule_published_setting_timeline_filing_requests_applications_1226.html"),
    ("CUPA-HR: DOL Issues Final Rule Raising Prevailing Wage Minimums for H-1B Visas and PERM (December 11, 2026)", "https://www.cupahr.org/resource/dol-issues-final-rule-raising-prevailing-wage-minimums-for-h-1b-visas-and-perm/"),
    ("Federal Register: Weighted Selection Process for Registrants and Petitioners Seeking To File Cap-Subject H-1B Petitions, final rule (December 29, 2025)", "https://www.govinfo.gov/content/pkg/FR-2025-12-29/html/2025-23853.htm"),
]
POSTS.append(dict(
    slug=slug1, title=title1, title_tag="New H-1B Prevailing Wage Rule (Feb 9, 2027): What It Means on OPT",
    category="Visa & Work Authorization",
    meta_desc="The Labor Department's final rule raises H-1B, E-3 and PERM prevailing wage levels from February 9, 2027: Level I moves from the 17th to the 34th percentile. What changes, who's covered, and what it means if you're on OPT or STEM OPT.",
    og_desc="From February 9, 2027, H-1B and PERM prevailing wages rise at every level. Here's what the December 11 final rule changes, what it leaves alone, and why it matters most for OPT candidates seeking sponsorship.",
    h1=title1,
    lede="The Labor Department published a final rule on December 11 that raises H-1B, E-3, and PERM prevailing wages at every level, starting February 9, 2027. Here's what changes, what stays the same, and what it means if you're on OPT and hoping for sponsorship.",
    body=body1,
    cta_h2="On OPT or STEM OPT and aiming for H-1B sponsorship?",
    cta_p="Wage rules are your employer's job. A resume, LinkedIn profile, and interview prep that make you worth sponsoring are the part we help with directly.",
    cta_href="/services", cta_label="See our services",
    excerpt="A final Labor Department rule lifts H-1B and PERM prevailing wages at every level from February 9, 2027, with entry level moving from the 17th to the 34th percentile. What it changes for OPT candidates hoping to be sponsored.",
    cover_src="opt-placement-agency-red-flags-dhs-warning-2026.webp",
    cover_alt="Paperwork and a calculator on a desk",
    cover_url="https://images.unsplash.com/photo-1554224154-26032ffc0d07",
))

# ---------------------------------------------------------------------------
# POST 2 — Job Market / AI and hiring: entry-level hiring studies, Dec 2026
# ---------------------------------------------------------------------------
slug2 = "blog-ai-entry-level-hiring-new-research-december-2026"
title2 = "Is AI Shrinking Entry-Level Tech Jobs? What New Employer Surveys and an MIT Study Actually Found"
body2 = """
      <p>If you're early in your career, you've probably heard both versions of the AI story this year: that AI is wiping out entry-level jobs, and that AI is creating new ones. Several pieces of research released in the past few weeks help sort out which version fits the data. The short answer is that AI isn't simply removing entry-level roles. It's changing which roles grow, how many people apply for each opening, and how employers decide whom to trust. That last part matters a lot for how you should apply.</p>

      <h2>What employers say: more entry-level hiring, not less</h2>
      <p>On December 17, the Strada Institute for the Future of Work released its fall 2026 employer survey, a nationally representative sample of 3,510 employers surveyed between September 17 and October 14. Among employers that use AI moderately or heavily, more than 60% said AI has increased their entry-level hiring, while 12% said it has decreased it. Employers adding entry-level roles most often cited growth or higher productivity (54%) and needing workers who can use AI tools (49%). Employers cutting entry-level roles most often said they were shifting tasks to experienced staff (42%).</p>
      <p>ZipRecruiter's annual employer survey, released in late November, points the same way. According to HR Dive's coverage, 30% of employers expect AI to be the leading reason for headcount growth in 2027, against 21% who expect it to reduce staffing, nearly the reverse of the year before. 36% expect entry-level workers to make up a larger share of new hires, up from 32% the prior year.</p>

      <h2>Where the cuts are concentrated</h2>
      <p>"More entry-level hiring overall" doesn't mean every entry-level job is safe. In Strada's data, the job types employers most often said were declining were customer support (39%), administrative or data entry work (35%), and data analytics (33%). If you're applying for junior data analyst roles, that last number is worth taking seriously: routine reporting work is exactly the kind of task employers say AI now handles. It doesn't mean data careers are closing; it means the junior roles that survive tend to ask for more than building standard reports.</p>
      <p>The broader 2027 outlook from Indeed Hiring Lab and Glassdoor, published November 18 and covered by Yahoo Finance, found that senior-level postings are rising while entry- and mid-level postings have fallen, a pattern the researchers expect to continue. Posting growth was strongest in software development, banking and finance, and engineering.</p>

      <h2>The career ladder is being redrawn, too</h2>
      <p>Strada also asked employers how AI is changing what junior staff actually do. 71% agreed, completely or somewhat, that AI lets entry-level staff do higher-level work sooner. At the same time, 55% agreed that entry-level workers using AI have a harder time developing the skills they'll need for higher-level roles. Among employers reducing entry-level roles because of AI, only 39% said they had a plan for finding the mid- and senior-level people they'll need later, and another 40% said they were concerned but had no plan. For job seekers, that's a hint about what to emphasize: employers want juniors who can produce more with AI and still show they understand the work underneath it.</p>

      <h2>The part most job seekers miss: AI is drowning out the signal</h2>
      <p>The most useful new research for applicants may be "Adversarial Hiring," a job market paper by MIT economists Whitney Zhang and Arjun Ramani. Using data on nearly 10,000 firms, covering about 12% of U.S. employment, they find that applicants' use of generative AI since 2023 has made resume text a weaker signal of who can actually do the job. For entry-level roles in occupations with few "AI-proof" signals, firms respond by hiring more through recruiters and referrals, leaning harder on experience and credentials, interviewing more intensively, and hiring less overall. The authors estimate this explains about one-fifth of the relative slowdown in entry-level hiring since 2023.</p>
      <p>Strada's survey shows the same pressure from the employer side. 44% of employers said applications per entry-level opening rose in 2026, and among those, 70% said about half or more of the increase came from candidates using AI. ZipRecruiter found 48% of companies now use skills tests to evaluate candidates, up from 38% in 2025, with critical thinking named as the top skill applicants lack.</p>

      <div class="pullout">
        <p><strong>Read these numbers for what they are.</strong> The Strada and ZipRecruiter figures are employers describing their own hiring and plans, not counts of actual hires, and surveys about what AI "caused" depend on how each employer sees it. The MIT paper is a working paper, and its one-fifth estimate is the authors' own; most of the entry-level slowdown remains unexplained by it. Taken together, they point in a direction, not to a precise forecast for any single job.</p>
        <span class="src">Strada Institute for the Future of Work (December 17, 2026); ZipRecruiter via HR Dive (November 30, 2026); Zhang and Ramani, "Adversarial Hiring"</span>
      </div>

      <h2>What this means for how you apply</h2>
      <p>If employers trust resume text less because so much of it now reads the same, then sending more AI-written applications makes your problem worse, not better. The research points toward signals that are harder to fake:</p>
      <ul>
        <li><strong>Fewer, sharper applications.</strong> A tailored resume that names the tools, data, and results from real work stands out more than the 40th identical summary paragraph in a stack.</li>
        <li><strong>Proof employers can check.</strong> A GitHub repository, a deployed project, a dashboard you built, or a verifiable certification gives an employer something AI text can't. Zhang and Ramani found earlier tools that strengthened signals were associated with more hiring.</li>
        <li><strong>Referrals and recruiters count for more.</strong> If firms are leaning on referrals and recruiters for entry-level roles, time spent building real professional connections is time well spent.</li>
        <li><strong>Prepare for skills tests and tougher interviews.</strong> With nearly half of employers using skills tests, practising timed SQL, coding, or case questions is part of the job search now, not an extra.</li>
        <li><strong>Show you use AI well, honestly.</strong> Strada's employers adding junior roles want people who can use AI tools. Describe a real task where AI helped you work faster and how you checked its output, rather than listing "AI" as a skill.</li>
      </ul>
      <p>The entry-level market is harder than it was a few years ago, but the new research suggests the door isn't closing so much as moving. If you want help turning your experience into a resume and LinkedIn profile that read as real and specific, and preparing for the tougher interviews that come with this shift, our <a href="/services">resume, LinkedIn, and interview prep services</a> are built for this kind of search. You can also message us on WhatsApp or ask Charlie on the site.</p>
"""
sources2 = [
    ("Strada Education Foundation: Entry-Level Hiring in the AI Era: From AI Agents to a Shifting Career Ladder (December 17, 2026)", "https://www.strada.org/stories/entry-level-hiring-in-the-ai-era-from-ai-agents-to-a-shifting-career-ladder"),
    ("Strada Institute for the Future of Work press release via GlobeNewswire/FinancialContent: New Survey Results: AI-Driven Growth and Demand for AI Skills Fuel Entry-Level Hiring (December 17, 2026)", "https://www.financialcontent.com/article/gnwcq-2026-12-17-new-survey-results-ai-driven-growth-and-demand-for-ai-skills-fuel-entry-level-hiring-even-as-employers-rethink-job-responsibilities"),
    ("HR Dive: More employers say AI is driving, not reducing, job growth (ZipRecruiter annual survey, November 30, 2026)", "https://www.hrdive.com/news/more-employers-say-ai-is-driving-not-reducing-job-growth/875893/"),
    ("Whitney Zhang and Arjun Ramani: Adversarial Hiring (job market paper, MIT)", "https://whitneyzhang.com/adversarial-hiring/"),
    ("Whitney Zhang research page: abstract of Adversarial Hiring", "https://whitneyzhang.com/"),
    ("Yahoo Finance: The 'low hire, low fire' job market could finally crack in 2027 (on the Indeed Hiring Lab and Glassdoor 2027 trends report, November 18, 2026)", "https://finance.yahoo.com/economy/article/the-low-hire-low-fire-job-market-could-finally-crack-in-2027-100000494.html"),
]
POSTS.append(dict(
    slug=slug2, title=title2, title_tag="Is AI Shrinking Entry-Level Tech Jobs? New December 2026 Research",
    category="Job Market",
    meta_desc="New December 2026 research on AI and entry-level hiring: Strada's survey of 3,510 employers, ZipRecruiter's 2027 outlook, and an MIT paper on how AI-written applications weaken resume signals. What it means for how you apply.",
    og_desc="More employers say AI is adding entry-level jobs than cutting them, but AI-written applications are making resumes a weaker signal. What three new studies found and how to apply differently.",
    h1=title2,
    lede="Employers in new surveys say AI is adding entry-level jobs more often than it's cutting them, while an MIT study finds AI-written applications are making resumes harder to trust. Here's what the research actually found and what it means for how you apply.",
    body=body2,
    cta_h2="Early in your career and competing with AI-written applications?",
    cta_p="Specific, verifiable experience stands out when everyone else sounds the same. Resume, LinkedIn, and interview prep built around the signals employers trust now.",
    cta_href="/services", cta_label="See our services",
    excerpt="Strada's December survey of 3,510 employers and ZipRecruiter's 2027 outlook say AI is adding entry-level roles more often than cutting them. An MIT paper explains the catch: AI-written applications make resumes harder to trust.",
    cover_src="topic-ai.webp",
    cover_alt="Laptop showing code",
    cover_url="https://images.unsplash.com/photo-1498050108023-c5249f4df085",
))

# ---------------------------------------------------------------------------
# POST 3 — Job Market / SEO location: Phoenix IT job search
# ---------------------------------------------------------------------------
slug3 = "blog-it-job-phoenix-arizona-2026"
title3 = "How to Get an IT Job in Phoenix, Arizona in 2026"
body3 = """
      <p>Phoenix doesn't get the headlines that Seattle or Austin do, but it has quietly become one of North America's larger tech labor markets, and its cost of living still compares well with most of them. A chipmaking build-out on the city's north side is adding a new layer to the market too. Here's what the current data says about Phoenix's tech job market, and how to position your search for it.</p>

      <h2>Where Phoenix stands in the data</h2>
      <p>CBRE's 2026 "Scoring Tech Talent" report, which compares 75 U.S. and Canadian markets, ranks Phoenix No. 20 among North America's leading tech talent markets, the same spot it held in 2025. CBRE says Phoenix has one of the largest tech workforces it tracks, just behind Austin, with tech workers making up 4.2% of total employment. The report puts the average tech wage in Phoenix at $121,166 and the average apartment rent at $1,474 a month, a rent-to-wage ratio of 14.6%, the eighth most affordable among the top 50 markets.</p>
      <p>At the state level, CompTIA's "State of the Tech Workforce 2026" counts more than 212,000 tech workers in Arizona and projects about 4,021 net new tech jobs in 2026, a 1.9% increase, after tech employment slipped 0.5% in 2025. That's steady rather than explosive growth, in line with CompTIA's national projection of 1.9%.</p>

      <h2>What the latest local numbers show</h2>
      <p>The Bureau of Labor Statistics' latest preliminary data for the Phoenix-Mesa-Chandler metro shows total nonfarm employment of about 2.52 million in November 2026, up 0.9% from a year earlier. The information sector, which includes software publishing, data processing, and telecommunications, grew faster, up 2.5% year over year to about 41,800 jobs. The metro unemployment rate was 4.6% in October 2026, also preliminary. Those figures describe a market that is growing, but not one where offers come easily.</p>

      <h2>The semiconductor factor</h2>
      <p>The biggest single story in Phoenix tech is TSMC's chipmaking campus in north Phoenix. On December 4, TSMC broke ground on the next phase of its Arizona expansion, and CEO C.C. Wei said the campus would create 18,000 jobs directly at TSMC, according to Al Jazeera's report on the event. Most of those are manufacturing, engineering, and technician roles rather than classic IT jobs, and they'll arrive over years rather than months. But large manufacturing sites also run on networks, data systems, security, and enterprise software, so the build-out widens the range of employers looking for infrastructure, cybersecurity, and data skills in the region.</p>

      <div class="pullout">
        <p><strong>Big announced job numbers aren't open roles you can apply to today.</strong> The 18,000 figure is a company projection for an expanded campus that will be built in phases, and many of those jobs are specialized fab roles that need specific training. For an IT job seeker, the semiconductor build-out is a reason to watch the region and to tailor for manufacturing-adjacent IT work, not a reason to expect a fast offer.</p>
        <span class="src">Al Jazeera, December 4, 2026; CBRE Scoring Tech Talent 2026</span>
      </div>

      <h2>Who's competing for Phoenix roles</h2>
      <p>Phoenix is producing a lot of its own talent. CBRE counts 18,481 tech degree graduates in the market from 2022 to 2024, and says the number of college-educated people in their 20s in Phoenix grew 23.9% from 2019 to 2024, the seventh-largest increase among U.S. markets. CBRE also estimates about 8,445 AI-specialty tech workers in the market. That means local employers have a growing pool to choose from, so a generic application has more competition than the city's lower profile might suggest.</p>
      <p>Nationally, the Indeed Hiring Lab and Glassdoor 2027 outlook found job postings above pre-pandemic levels in 299 of the 385 U.S. metros it analyzed, but with senior-level postings rising while entry- and mid-level postings fell. Expect that same split in Phoenix: experienced candidates have more options than new graduates.</p>

      <h2>What the cost numbers mean for you</h2>
      <p>The affordability figure is one of Phoenix's clearest advantages. CBRE's 14.6% rent-to-wage ratio means the average apartment rent takes a smaller share of the average tech wage than in most large tech markets in its ranking. If you're comparing an offer in Phoenix with one in a coastal market, compare what's left after housing, not just the headline salary. A somewhat lower salary in Phoenix can leave you with more month-to-month room than a higher one where rent takes a much larger share. That math works best when you check current listings for the neighborhoods you'd actually live in and commute from, since averages hide wide differences across a metro this spread out.</p>

      <h2>How to position your search for Phoenix</h2>
      <ul>
        <li><strong>Tailor for the local mix.</strong> Alongside software and data roles, look at IT infrastructure, cloud, and cybersecurity positions with manufacturing, logistics, healthcare, and financial services employers, and use the exact tools those postings name in your resume.</li>
        <li><strong>Price your expectations to the market.</strong> CBRE's average tech wage of $121,166 is an average across experience levels, not an entry-level figure. Research the specific role and level before you negotiate.</li>
        <li><strong>Make relocation easy to say yes to.</strong> If you're applying from another state, say on your resume or in your summary that you're relocating to Phoenix and when. Unclear location is a common reason recruiters pass on out-of-state applicants.</li>
        <li><strong>Lean on verifiable skills.</strong> With more applicants per opening nationally, projects, certifications, and portfolio work you can show often carry more weight than another keyword in your summary.</li>
        <li><strong>On OPT or STEM OPT?</strong> Check early whether an employer can support your work authorization needs, for example whether it is enrolled in E-Verify for STEM OPT, so you don't spend weeks on a process that can't finish.</li>
      </ul>
      <h2>A realistic way to run the search</h2>
      <p>Treat Phoenix as a market where steady effort pays off more than volume. Pick two or three role types that match your strongest experience, build a resume version for each, and track which version gets responses. Follow up with recruiters who post Phoenix roles on LinkedIn, and connect with people already working at the employers you want; referrals matter more when applicant pools are large. Give yourself a weekly target you can keep up, such as a set number of tailored applications and a few genuine networking conversations, and adjust after a month based on what's actually working rather than applying everywhere at once.</p>
      <p>Our <a href="/location-phoenix">Phoenix job placement page</a> covers how we support candidates targeting the Phoenix metro, and you can see every market we work with on our <a href="/locations">locations page</a>. If you want a resume and LinkedIn profile tailored to what Phoenix employers are hiring for, plus interview prep for the roles you're targeting, take a look at our <a href="/services">services</a>, message us on WhatsApp, or ask Charlie on the site.</p>
"""
sources3 = [
    ("CBRE: Phoenix Ranks Among North America's Top 20 Tech Talent Markets in CBRE's 2026 Scoring Tech Talent report (August 25, 2026)", "https://www.cbre.com/press-releases/phoenix-ranks-among-north-america-top-20-tech-talent-markets-in-cbre-2026-scoring-tech-talent"),
    ("CBRE: Scoring Tech Talent 2026", "https://www.cbre.com/insights/books/scoring-tech-talent-2026"),
    ("AZ Big Media: Arizona will add 4,000-plus new jobs to tech workforce in 2026, report shows (CompTIA data, April 7, 2026)", "https://azbigmedia.com/business/arizona-will-add-4000-plus-new-jobs-to-tech-workforce-in-2026-report-shows"),
    ("CompTIA: State of the Tech Workforce 2026 press release", "https://www.comptia.org/en-us/about-us/news/press-releases/Key-employment-metrics-market-insights-and-the-impact-of-AI-revealed-in-CompTIA-State-of-Tech-Workforce-2026-report/"),
    ("U.S. Bureau of Labor Statistics: Phoenix-Mesa-Chandler, AZ Economy at a Glance", "https://www.bls.gov/eag/eag.az_phoenix_msa.htm"),
    ("Al Jazeera: Trump joins TSMC groundbreaking for Arizona chip campus (December 4, 2026)", "https://www.aljazeera.com/economy/2026/12/4/trump-joins-tsmc-groundbreaking-for-arizona-chip-campus"),
    ("Yahoo Finance: The 'low hire, low fire' job market could finally crack in 2027 (on the Indeed Hiring Lab and Glassdoor 2027 trends report, November 18, 2026)", "https://finance.yahoo.com/economy/article/the-low-hire-low-fire-job-market-could-finally-crack-in-2027-100000494.html"),
]
POSTS.append(dict(
    slug=slug3, title=title3, title_tag=title3,
    category="Job Market",
    meta_desc="Phoenix ranks No. 20 in CBRE's 2026 tech talent report, with a $121,166 average tech wage and one of the most affordable rent-to-wage ratios. What the latest data says about IT jobs in Phoenix and how to position your search.",
    og_desc="Phoenix has one of North America's larger tech workforces, steady job growth and a chipmaking build-out. Here's what the data says about Phoenix IT jobs in 2026 and how to stand out.",
    h1=title3,
    lede="Phoenix ranks No. 20 in North America for tech talent, pays an average tech wage of $121,166, and has a chipmaking build-out under way. Here's what the latest data says about the Phoenix IT job market and how to position your search.",
    body=body3,
    cta_h2="Targeting IT jobs in Phoenix?",
    cta_p="A resume and LinkedIn profile tailored to what Phoenix employers are hiring for, plus interview prep for the roles you want.",
    cta_href="/services", cta_label="See our services",
    excerpt="Phoenix ranks No. 20 for tech talent in CBRE's 2026 report, with steady growth, an average tech wage of $121,166 and a chipmaking build-out under way. What that means for an IT job search there.",
    cover_src="topic-city.webp",
    cover_alt="Aerial view of a city skyline",
    cover_url="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df",
))

SOURCES = [sources1, sources2, sources3]


def words(html):
    import re
    return len(re.sub(r"<[^>]+>", " ", html).split())


def main():
    covers = os.path.join(ROOT, "assets/insights/covers")
    reg_path = os.path.join(ROOT, "scripts/posts_registry.json")
    cred_path = os.path.join(covers, "credits.json")
    reg = json.load(open(reg_path, encoding="utf-8"))
    cred = json.load(open(cred_path, encoding="utf-8"))
    have = {p["slug"] for p in reg}
    new_entries = []
    for p in POSTS:
        short = p["slug"][len("blog-"):]
        dest = os.path.join(covers, short + ".webp")
        shutil.copyfile(os.path.join(covers, p["cover_src"]), dest)
        src = "/assets/insights/covers/%s.webp" % short
        if not any(c.get("file") == src for c in cred["covers"]):
            cred["covers"].append({
                "file": src, "post": p["slug"], "alt": p["cover_alt"],
                "source": "Unsplash", "image_url": p["cover_url"],
                "photographer": None, "topic": None,
                "license": "Unsplash License (https://unsplash.com/license): free to use, attribution not required",
                "edits": "cropped to 16:9, 1200px wide, Growx navy duotone, WebP",
            })
        p["date_iso"], p["date_display"] = DATE_ISO, DATE_DISPLAY
        mins = max(1, round(words(p["body"]) / 200))
        p["read_time"] = "%d min" % mins
        if p["slug"] not in have:
            new_entries.append({
                "slug": p["slug"], "title": p["title"], "category": p["category"],
                "date_iso": DATE_ISO, "date_display": DATE_DISPLAY,
                "read_time": p["read_time"], "excerpt": p["excerpt"],
                "cover": {"src": src, "alt": p["cover_alt"]},
            })
    reg = new_entries + reg
    with open(reg_path, "w", encoding="utf-8") as f:
        json.dump(reg, f, indent=2, ensure_ascii=False)
        f.write("\n")
    with open(cred_path, "w", encoding="utf-8") as f:
        json.dump(cred, f, indent=1, ensure_ascii=False)
        f.write("\n")
    subprocess.run([sys.executable, os.path.join(ROOT, "scripts/make_og.py")], check=True, cwd=ROOT)

    keys = ("slug", "title", "title_tag", "category", "date_iso", "date_display", "read_time",
            "meta_desc", "og_desc", "h1", "lede", "body", "cta_h2", "cta_p", "cta_href", "cta_label")
    for p, src in zip(POSTS, SOURCES):
        html = render_post({k: p[k] for k in keys}, build_sources_html(src))
        out = os.path.join(ROOT, "insights", p["slug"][len("blog-"):] + ".html")
        with open(out, "w", encoding="utf-8") as f:
            f.write(html)
        print("Wrote %s (%d body words, %s)" % (out, words(p["body"]), p["read_time"]))
    print("Slugs:", [p["slug"] for p in POSTS])


if __name__ == "__main__":
    main()
