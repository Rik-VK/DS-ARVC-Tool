/* Static explanatory content: Theory and Gaia-X. */
const THEORY_HTML = `
<div class="ph"><div><div class="eyebrow">Theoretical basis</div><h2>Theory behind the framework</h2>
  <p>The framework joins two bodies of theory. Data-space theory says which roles and infrastructure are needed to share data under the control of the data holder. Service-dominant logic says how the resources of several actors create value together. The configurations connect the two.</p></div>
  <div class="r"><div class="seg" id="thSeg">
    <button class="on" data-th="ds">Data spaces and roles</button>
    <button data-th="sdl">Service-dominant logic</button>
    <button data-th="res">Resource classes</button>
    <button data-th="cfg">Configurational logic</button>
  </div></div></div>

<section class="th-sec on" data-th="ds">
  <div class="two">
    <div class="panel"><h3>What is a data space?</h3>
      <p>In simple terms: a set of agreements and technical services that lets organisations use each other’s data without handing the data over to one central party. The data stay at the source, and each exchange happens under terms the holder has set (Otto, 2022; Curry et al., 2022).</p>
      <p><b>Data sovereignty</b> is the core idea: the holder decides who may use the data, for what purpose and on which terms (Jarke et al., 2019).</p>
      <p class="ex">Mobility example: a tram operator keeps its live vehicle positions on its own systems. A travel app finds them in the catalogue, accepts the usage terms and receives them directly from the operator.</p></div>
    <div class="panel"><h3>Roles are functions, not organisations</h3>
      <p>A role describes something that must be done in a data space. One actor can hold several roles, and several actors can share one. Listing roles shows which functions are covered and which are missing (Gessler et al., 2025).</p>
      <p>The framework uses <b>eight role categories</b>: four in the data chain and four around it.</p>
      <p class="note">Funding is treated as a resource, not as a role. A funder is described by the role it holds and the value it experiences.</p>
      <p class="ex">Health example: a quality registry is both data owner (it decides on reuse) and data provider (it delivers the data).</p></div>
  </div>

  <div class="sec-h">The eight role categories</div>
  <p class="sec-sub">Under each role you see which actors of the model that is loaded now hold it. A role without an actor is a possible gap.</p>
  <div class="roles8" id="thRoles"></div>

  <div class="sec-h">How the roles work together</div>
  <p class="sec-sub">A simplified picture of data-space infrastructure, following the International Data Spaces and Gaia-X approaches.</p>
  <div class="panel">
    <svg class="gx-svg" viewBox="0 0 1000 330" role="img" aria-label="Data owner, data provider, data consumer and data user in a chain. Between provider and consumer sit a catalogue and two connectors run by the technical infrastructure provider. Below them: governance actor, orchestrator and regulator.">
      <defs><marker id="th-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#0e6b70"/></marker></defs>
      <g font-family="IBM Plex Sans,sans-serif" font-size="13">
        <rect x="10" y="60" width="150" height="62" rx="10" fill="#fff" stroke="#0e6b70" stroke-width="2"/><text x="85" y="88" text-anchor="middle" font-weight="700" fill="#0f2327">Data Owner</text><text x="85" y="106" text-anchor="middle" font-size="11" fill="#54696c">sets the terms</text>
        <rect x="200" y="60" width="150" height="62" rx="10" fill="#fff" stroke="#0e6b70" stroke-width="2"/><text x="275" y="88" text-anchor="middle" font-weight="700" fill="#0f2327">Data Provider</text><text x="275" y="106" text-anchor="middle" font-size="11" fill="#54696c">makes data available</text>
        <rect x="650" y="60" width="150" height="62" rx="10" fill="#fff" stroke="#0e6b70" stroke-width="2"/><text x="725" y="88" text-anchor="middle" font-weight="700" fill="#0f2327">Data Consumer</text><text x="725" y="106" text-anchor="middle" font-size="11" fill="#54696c">receives data</text>
        <rect x="840" y="60" width="150" height="62" rx="10" fill="#fff" stroke="#0e6b70" stroke-width="2"/><text x="915" y="88" text-anchor="middle" font-weight="700" fill="#0f2327">Data User</text><text x="915" y="106" text-anchor="middle" font-size="11" fill="#54696c">uses it for a purpose</text>
        <path d="M160 91H196" stroke="#0e6b70" stroke-width="2" marker-end="url(#th-ah)"/><path d="M800 91H836" stroke="#0e6b70" stroke-width="2" marker-end="url(#th-ah)"/>
        <rect x="380" y="14" width="240" height="196" rx="12" fill="#dcebea" stroke="#b4d2d0"/>
        <text x="500" y="36" text-anchor="middle" font-weight="700" font-size="12" fill="#0a4f55">Technical Infrastructure Provider</text>
        <rect x="430" y="48" width="140" height="40" rx="8" fill="#082a2e"/><text x="500" y="65" text-anchor="middle" fill="#fff" font-weight="700" font-size="12">Catalogue</text><text x="500" y="80" text-anchor="middle" fill="#9fd3cf" font-size="10">publish and discover</text>
        <rect x="396" y="140" width="92" height="52" rx="8" fill="#fff" stroke="#0e6b70"/><text x="442" y="163" text-anchor="middle" font-weight="700" font-size="12" fill="#0f2327">Connector</text><text x="442" y="180" text-anchor="middle" font-size="10" fill="#54696c">provider policy</text>
        <rect x="512" y="140" width="92" height="52" rx="8" fill="#fff" stroke="#0e6b70"/><text x="558" y="163" text-anchor="middle" font-weight="700" font-size="12" fill="#0f2327">Connector</text><text x="558" y="180" text-anchor="middle" font-size="10" fill="#54696c">consumer policy</text>
        <path d="M488 166H508" stroke="#0e6b70" stroke-width="2.5" marker-end="url(#th-ah)"/>
        <path d="M275 122V166H392" fill="none" stroke="#0e6b70" stroke-width="2" marker-end="url(#th-ah)"/>
        <path d="M604 166H725V126" fill="none" stroke="#0e6b70" stroke-width="2" marker-end="url(#th-ah)"/>
        <path d="M350 78H426" fill="none" stroke="#0e6b70" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#th-ah)"/>
        <path d="M650 78H574" fill="none" stroke="#0e6b70" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#th-ah)"/>
        <rect x="150" y="250" width="200" height="56" rx="10" fill="#082a2e"/><text x="250" y="275" text-anchor="middle" fill="#fff" font-weight="700">Governance Actor</text><text x="250" y="292" text-anchor="middle" fill="#9fd3cf" font-size="11">sets the internal rules</text>
        <rect x="400" y="250" width="200" height="56" rx="10" fill="#082a2e"/><text x="500" y="275" text-anchor="middle" fill="#fff" font-weight="700">Orchestrator</text><text x="500" y="292" text-anchor="middle" fill="#9fd3cf" font-size="11">coordinates the ecosystem</text>
        <rect x="650" y="250" width="200" height="56" rx="10" fill="#082a2e"/><text x="750" y="275" text-anchor="middle" fill="#fff" font-weight="700">Regulator</text><text x="750" y="292" text-anchor="middle" fill="#9fd3cf" font-size="11">sets the law from outside</text>
      </g>
    </svg>
    <div class="four" style="margin-top:14px">
      <p><b>1. Data chain.</b> Owner, provider, consumer and user: who decides, who delivers, who receives the data and who uses it.</p>
      <p><b>2. Control plane.</b> Providers publish descriptions of datasets in a catalogue; consumers search it (dashed lines).</p>
      <p><b>3. Data plane.</b> Data move directly between two connectors, each enforcing the policy of its side.</p>
      <p><b>4. Around it.</b> Governance sets the rules, the orchestrator coordinates, the regulator sets the law.</p>
    </div>
  </div>
</section>

<section class="th-sec" data-th="sdl">
  <div class="two">
    <div class="panel"><h3>Value is created in use</h3>
      <p>In simple terms: a product or a dataset has no value while it sits on a shelf. Value appears when someone uses it to get something done. Service-dominant logic therefore sees every exchange as <b>service</b>: applying knowledge and skills for the benefit of another party (Vargo &amp; Lusch, 2004, 2016).</p>
      <p>Every actor both contributes resources and benefits. Value is co-created; nobody delivers it alone.</p>
      <p class="ex">Health example: registry records become valuable when a researcher analyses them, or when a care team uses the benchmark to change a treatment.</p></div>
    <div class="panel"><h3>Operand and operant resources</h3>
      <div class="two" style="gap:10px">
        <p class="ex"><b>Operand.</b> Resources that are acted upon: data, funding, infrastructure, standards.</p>
        <p class="note"><b>Operant.</b> Resources that act on others: knowledge, skills, capabilities. The main source of value.</p>
      </div>
      <p style="margin-top:10px">Data are operand. Separating them from capabilities shows whether a value proposition lacks data or lacks the ability to do something with data (Madhavaram &amp; Hunt, 2008).</p>
      <p class="ex">Mobility example: vehicle availability feeds are operand; the routing capability of the travel app is operant. A journey advice needs both.</p></div>
  </div>
  <div class="sec-h">Value co-creation in four steps</div>
  <p class="sec-sub">How the resources of several actors create value that none could create alone (Caridà et al., 2019; Frow et al., 2014).</p>
  <div class="flow4">
    <div><span class="n">1</span><h4>Resource integration</h4><p>Actors combine resources that fit together. The data space is what connects them.</p></div>
    <div><span class="n">2</span><h4>Value architecture</h4><p>The description of which resources, of which actors, realise one value proposition, and how.</p></div>
    <div><span class="n">3</span><h4>Value proposition</h4><p>A promise of value that invites another actor to take part. It is an offer, not yet value.</p></div>
    <div><span class="n">4</span><h4>Value in use</h4><p>Value appears when the beneficiary uses the offer in its own context.</p></div>
  </div>
  <div class="two" style="margin-top:16px">
    <div class="panel"><h3>Offered and experienced value</h3>
      <p>Each actor <b>offers</b> value to others and <b>experiences</b> value itself. The tool records both per actor. Comparing them shows whether taking part pays off for that actor.</p>
      <p class="ex">Mobility example: shared-mobility operators offer live availability data and experience only a few extra rides. That imbalance is a gap.</p></div>
    <div class="panel"><h3>The focal value proposition</h3>
      <p>All value propositions in a data space serve one shared goal, the focal value proposition. Rules and agreements (institutions, in the terms of Vargo &amp; Lusch, 2016) decide which combinations of resources are allowed.</p>
      <p class="ex">Health example: “faster and cheaper health research on linked, trusted data” is the focal value. An access committee decides which combinations of data a study may use.</p></div>
  </div>
</section>

<section class="th-sec" data-th="res">
  <div class="panel"><h3>Why classify resources?</h3>
    <p>In simple terms: not every resource is equally easy to get or to replace. A raw data file can be copied; the ability to keep fifty organisations working together cannot. The classes B1 to B8 sort resources by what they are and how much they are worth to the ecosystem, building on the hierarchy of operant resources by Madhavaram and Hunt (2008).</p></div>
  <div class="sec-h">B1 to B4: data, by state</div>
  <p class="sec-sub">More processing means more possible uses. This is a higher value potential, not a fixed value.</p>
  <div class="states" id="thStates"></div>
  <div class="sec-h">B5: other operand resources</div>
  <p class="sec-sub">Non-data resources that actors work with: infrastructure, funding, standards documents, agreements, catalogues.</p>
  <div class="states" id="thB5" style="grid-template-columns:1fr"></div>
  <div class="sec-h">B6 to B8: capabilities, by level</div>
  <p class="sec-sub">Higher levels are harder to build or replace. Spread over several partners they create both value and dependency.</p>
  <div class="states" id="thOperant" style="grid-template-columns:repeat(3,1fr)"></div>
  <div class="three" style="margin-top:16px">
    <div class="panel"><h3>Missing basic resource</h3><p>A single building block is absent. Acquire it or activate an actor that has it.</p><p class="ex">A registry lacks the skill to map local codes to an international code system; an EHR vendor has it.</p></div>
    <div class="panel"><h3>Weak composite resource</h3><p>The building blocks exist but are not combined well. Integrate them.</p><p class="ex">Timetables, traffic data and routing skills exist with three actors but are not yet joined into one journey advice.</p></div>
    <div class="panel"><h3>Unused interconnected resource</h3><p>A hard-to-replace capability exists but is not used for a value. Use it.</p><p class="ex">A foundation that already aligns all operators could also set shared usage terms.</p></div>
  </div>
</section>

<section class="th-sec" data-th="cfg">
  <div class="panel"><h3>From ecosystem to business model</h3>
    <p>In simple terms: a business model for a data space is complete when every needed role is taken by an actor, every value proposition consists of resources that actors bring, and every actor experiences enough value in return for what it offers. The framework makes these elements explicit in four connected configurations and helps to adapt them with an application guide.</p></div>
  <div class="sec-h">Four configurations</div>
  <div class="four">
    <div class="panel"><div class="eyebrow">1 \u00b7 Actor configuration</div><h3>Who takes part, in which role?</h3>
      <p>Map each actor to the eight roles. Look for roles without an actor and actors without a role.</p>
      <p class="ex">No actor sets the usage rules in the mobility data space: the Governance Actor role is empty.</p></div>
    <div class="panel"><div class="eyebrow">2 \u00b7 Resource configuration</div><h3>What does each actor bring?</h3>
      <p>List the resources per actor and classify them B1 to B8. Look for resources that no value proposition uses and data that are not yet interoperable.</p>
      <p class="ex">The tram operator holds occupancy counts that are part of no value proposition.</p></div>
    <div class="panel"><div class="eyebrow">3 \u00b7 Value configuration</div><h3>Which value is offered and experienced?</h3>
      <p>Describe each value proposition once, with its value architecture, the actors that offer it and the actors that experience it. Look for actors that offer value without experiencing any.</p>
      <p class="ex">Hospitals carry the cost of registration but mainly experience a late benchmark in return.</p></div>
    <div class="panel"><div class="eyebrow">4 \u00b7 Relational configuration</div><h3>How is it all connected?</h3>
      <p>An actor takes one or more roles and holds resources; each resource belongs to exactly one actor; each value proposition consists of at least one resource; actors offer or experience value propositions. An actor whose resources are part of a value proposition offers it.</p>
      <p class="ex">One registry dataset feeds several value propositions for different actors.</p></div>
  </div>
  <div class="sec-h">Gaps: vulnerabilities and opportunities</div>
  <p class="sec-sub">Each gap gets a gap response starting point (actor, resource or value), which is the configuration in which it was found, and one or more codes. Vulnerabilities threaten the model; opportunities are value that is within reach.</p>
  <div class="codes" id="thCodes"></div>
  <div class="sec-h">Six configurational pathways</div>
  <p class="sec-sub">A pathway starts from the configuration in which the gap is found and then examines the other two configurations, in either order. Each step has its own guiding questions, informed by the criteria of structural validity, feasibility, viability and robustness (Gilsing et al., 2021). Treating a gap on the Gaps page follows these questions.</p>
  <div class="three">
    <div class="panel"><div class="eyebrow">Actor-led</div><h3>A.1 and A.2</h3><p>Start when a role is unfilled, the contribution of an actor is unclear or its participation needs to be reconsidered. A.1 moves from what the actor could contribute to its resources and then to value; A.2 moves from its goals to the value it offers and experiences, then to resources.</p></div>
    <div class="panel"><div class="eyebrow">Resource-led</div><h3>R.1 and R.2</h3><p>Start when data, capabilities or other resources are missing, underused or newly available. R.1 asks what limits the use of a resource and which actors could unlock it; R.2 starts from the possible uses of the resource and the value they could offer.</p></div>
    <div class="panel"><div class="eyebrow">Value-led</div><h3>V.1 and V.2</h3><p>Start when a value proposition needs further development. V.1 starts from what the beneficiary seeks to achieve and looks for the actors that must contribute; V.2 starts from the existing value architecture and asks which resources are missing or underused.</p></div>
  </div>
  <div class="sec-h">From gaps to a completed business model</div>
  <div class="flow4">
    <div><span class="n">1</span><h4>Find the gap</h4><p>The model checks and the configurational architecture show where a role, resource or value is missing, unused or out of balance.</p></div>
    <div><span class="n">2</span><h4>Follow a pathway</h4><p>Start in the configuration where the gap is found and answer the guiding questions for each step.</p></div>
    <div><span class="n">3</span><h4>Record the change</h4><p>Record the agreed change in the configurations, so the model stays the shared reference. A change for one actor may raise new questions for others.</p></div>
    <div><span class="n">4</span><h4>Final check and notation</h4><p>Check the configuration as a whole, then carry it into a business model notation such as the BMC or the SDBM/R.</p></div>
  </div>
  <p class="sec-sub" style="margin-top:14px">The <a href="#examples">business model examples</a> walk through this for the mobility and the health data space, in the service-dominant business model radar (Turetken et al., 2019), the Business Model Canvas (Osterwalder &amp; Pigneur, 2010), the CBMX network business model matrix and the configurational view.</p>
</section>

<div class="sec-h">References</div>
<div class="panel refs">
  <p>Caridà, A., Edvardsson, B., &amp; Colurcio, M. (2019). Conceptualizing resource integration as an embedded process: Matching, resourcing and valuing. <i>Marketing Theory, 19</i>(1), 65–84. https://doi.org/10.1177/1470593118772215</p>
  <p>Curry, E., Scerri, S., &amp; Tuikka, T. (2022). Data spaces: Design, deployment, and future directions. In E. Curry, S. Scerri, &amp; T. Tuikka (Eds.), <i>Data spaces: Design, deployment and future directions</i> (pp. 1–17). Springer. https://doi.org/10.1007/978-3-030-98636-0_1</p>
  <p>Frow, P., McColl-Kennedy, J. R., Hilton, T., Davidson, A., Payne, A., &amp; Brozovic, D. (2014). Value propositions: A service ecosystems perspective. <i>Marketing Theory, 14</i>(3), 327–351. https://doi.org/10.1177/1470593114534346</p>
  <p>Gessler, J., Cencic, M. R., Metzner, C., Wieker, H., Lindow, K., &amp; Schulz, W. H. (2025). Business models and organizational roles of data spaces: A framework for value creation in data ecosystems. <i>Data in Brief, 61</i>, Article 111795. https://doi.org/10.1016/j.dib.2025.111795</p>
  <p>Gilsing, R., T\u00fcretken, O., Ozkan, B., Grefen, P., Adali, O. E., Wilbik, A., &amp; Berkers, F. (2021). Evaluating the design of service-dominant business models: A qualitative method. <i>Pacific Asia Journal of the Association for Information Systems, 13</i>(1), 36\u201370. https://doi.org/10.17705/1pais.13102</p>
  <p>Jarke, M., Otto, B., &amp; Ram, S. (2019). Data sovereignty and data space ecosystems. <i>Business &amp; Information Systems Engineering, 61</i>, 549–550. https://doi.org/10.1007/s12599-019-00614-2</p>
  <p>Madhavaram, S., &amp; Hunt, S. D. (2008). The service-dominant logic and a hierarchy of operant resources: Developing masterful operant resources and implications for marketing strategy. <i>Journal of the Academy of Marketing Science, 36</i>(1), 67–82. https://doi.org/10.1007/s11747-007-0063-z</p>
  <p>Osterwalder, A., &amp; Pigneur, Y. (2010). <i>Business model generation: A handbook for visionaries, game changers, and challengers</i>. John Wiley &amp; Sons.</p>
  <p>Otto, B. (2022). The evolution of data spaces. In B. Otto, M. ten Hompel, &amp; S. Wrobel (Eds.), <i>Designing data spaces: The ecosystem approach to competitive advantage</i> (pp. 3–15). Springer. https://doi.org/10.1007/978-3-030-93975-5_1</p>
  <p>Turetken, O., Grefen, P., Gilsing, R., &amp; Adali, O. E. (2019). Service-dominant business model design for digital innovation in smart mobility. <i>Business &amp; Information Systems Engineering, 61</i>(1), 9–29. https://doi.org/10.1007/s12599-018-0565-x</p>
  <p>Vargo, S. L., &amp; Lusch, R. F. (2004). Evolving to a new dominant logic for marketing. <i>Journal of Marketing, 68</i>(1), 1–17. https://doi.org/10.1509/jmkg.68.1.1.24036</p>
  <p>Vargo, S. L., &amp; Lusch, R. F. (2016). Institutions and axioms: An extension and update of service-dominant logic. <i>Journal of the Academy of Marketing Science, 44</i>(1), 5–23. https://doi.org/10.1007/s11747-015-0456-3</p>
</div>`;

const GAIA_HTML = `
<div class="ph"><div><div class="eyebrow">Data-space theory</div><h2>Gaia-X</h2>
  <p>Gaia-X is one of the main European reference approaches for data spaces. This page explains its ideas in plain terms and shows how they map onto the eight roles of the framework.</p></div></div>

<div class="two">
  <div class="panel"><h3>What Gaia-X is, in simple terms</h3>
    <p>Think of a trade fair where every stand has to show a checked badge: who the company is, where it is based and which rules it follows. Visitors can then compare offers and trust what is written on the badge, without knowing each company personally.</p>
    <p>Gaia-X is the system of badges and checks, for digital services and data. It is a European initiative, launched in 2019, that aims at a federated ecosystem in which data are shared and processed under European rules (Gerlach et al., 2024). It is not a cloud or a platform of its own. It consists of specifications, rules and open-source software that existing providers can adopt (Gaia-X, 2025a).</p>
    <p class="ex">Mobility example: the tram operator, the travel app and the connector provider each hold a verified credential. Before data flows, each side can check automatically that the other is who it says it is.</p></div>
  <div class="panel"><h3>Three ideas to remember</h3>
    <ul>
      <li><b>Federation.</b> Many equal parties and a few shared services, instead of one central platform owner.</li>
      <li><b>Sovereignty.</b> The party that offers data or a service sets the terms, and those terms travel with the offer as machine-readable policies.</li>
      <li><b>Verifiable trust.</b> Claims about participants and services are signed and can be checked by software, so trust does not depend on knowing each other.</li>
    </ul>
    <p class="note" style="margin-top:10px">Gaia-X describes how trust is established. It does not say why an actor would take part or who pays. That is the business-model question this tool is for.</p></div>
</div>

<div class="sec-h">The conceptual model</div>
<p class="sec-sub">The roles below come from the Gaia-X Architecture Document. Earlier releases name Provider, Consumer and Federator as participant roles; later releases put more weight on credentials and trust anchors (Gaia-X, 2025a).</p>
<div class="panel">
  <svg class="gx-svg" viewBox="0 0 1000 380" role="img" aria-label="A provider describes a service offering in a signed self-description and publishes it in the federated catalogue. A consumer finds it, a contract is negotiated and the service is consumed. Federation services and trust anchors support both sides.">
    <defs><marker id="gx-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#0e6b70"/></marker></defs>
    <g font-family="IBM Plex Sans,sans-serif" font-size="13">
      <rect x="20" y="30" width="190" height="96" rx="12" fill="#fff" stroke="#0e6b70" stroke-width="2"/>
      <text x="115" y="58" text-anchor="middle" font-weight="700" fill="#0f2327">Provider</text>
      <text x="115" y="78" text-anchor="middle" font-size="11" fill="#54696c">operates resources and</text><text x="115" y="93" text-anchor="middle" font-size="11" fill="#54696c">offers them as services</text>
      <text x="115" y="113" text-anchor="middle" font-size="10.5" fill="#0a4f55" font-weight="600">provider (usage) policy</text>
      <rect x="790" y="30" width="190" height="96" rx="12" fill="#fff" stroke="#0e6b70" stroke-width="2"/>
      <text x="885" y="58" text-anchor="middle" font-weight="700" fill="#0f2327">Consumer</text>
      <text x="885" y="78" text-anchor="middle" font-size="11" fill="#54696c">searches offerings and</text><text x="885" y="93" text-anchor="middle" font-size="11" fill="#54696c">consumes services</text>
      <text x="885" y="113" text-anchor="middle" font-size="10.5" fill="#0a4f55" font-weight="600">consumer (search) policy</text>
      <rect x="290" y="20" width="170" height="60" rx="10" fill="#dcebea" stroke="#b4d2d0"/><text x="375" y="45" text-anchor="middle" font-weight="700" fill="#0a4f55">Service offering</text><text x="375" y="63" text-anchor="middle" font-size="11" fill="#54696c">signed self-description</text>
      <rect x="540" y="20" width="170" height="60" rx="10" fill="#082a2e"/><text x="625" y="45" text-anchor="middle" font-weight="700" fill="#fff">Federated catalogue</text><text x="625" y="63" text-anchor="middle" font-size="11" fill="#9fd3cf">publish and discover</text>
      <path d="M210 52H286" stroke="#0e6b70" stroke-width="2" marker-end="url(#gx-ah)"/><path d="M460 50H536" stroke="#0e6b70" stroke-width="2" marker-end="url(#gx-ah)"/><path d="M790 52H714" stroke="#0e6b70" stroke-width="2" marker-end="url(#gx-ah)"/>
      <rect x="290" y="112" width="420" height="50" rx="10" fill="#fff" stroke="#0e6b70" stroke-dasharray="6 4"/><text x="500" y="134" text-anchor="middle" font-weight="700" fill="#0f2327">Contract</text><text x="500" y="151" text-anchor="middle" font-size="11" fill="#54696c">negotiated before any data or service is exchanged</text>
      <path d="M210 100L286 130" stroke="#0e6b70" stroke-width="2" marker-end="url(#gx-ah)"/><path d="M790 100L714 130" stroke="#0e6b70" stroke-width="2" marker-end="url(#gx-ah)"/>
      <path d="M115 126V196H885V130" fill="none" stroke="#0e6b70" stroke-width="2.5" marker-end="url(#gx-ah)"/><text x="500" y="188" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0a4f55">service instance or data, under the contract</text>
      <rect x="20" y="230" width="960" height="130" rx="14" fill="#082a2e"/>
      <text x="40" y="256" fill="#9fd3cf" font-weight="700" font-size="11" letter-spacing="1">FEDERATOR: FEDERATION SERVICES AND TRUST</text>
      <g fill="#0d3a40" stroke="#1d5a60"><rect x="40" y="270" width="210" height="72" rx="9"/><rect x="270" y="270" width="210" height="72" rx="9"/><rect x="500" y="270" width="210" height="72" rx="9"/><rect x="730" y="270" width="230" height="72" rx="9"/></g>
      <g fill="#fff" font-weight="700" font-size="12.5"><text x="145" y="296" text-anchor="middle">Identity and trust</text><text x="375" y="296" text-anchor="middle">Federated catalogue</text><text x="605" y="296" text-anchor="middle">Sovereign data exchange</text><text x="845" y="296" text-anchor="middle">Compliance</text></g>
      <g fill="#b9d6d4" font-size="10.8"><text x="145" y="314" text-anchor="middle">verifiable credentials,</text><text x="145" y="328" text-anchor="middle">decentralised identifiers</text>
      <text x="375" y="314" text-anchor="middle">self-descriptions of</text><text x="375" y="328" text-anchor="middle">participants and services</text>
      <text x="605" y="314" text-anchor="middle">contract negotiation,</text><text x="605" y="328" text-anchor="middle">usage policies, logging</text>
      <text x="845" y="314" text-anchor="middle">trust anchors and the Gaia-X</text><text x="845" y="328" text-anchor="middle">Digital Clearing Houses</text></g>
    </g>
  </svg>
</div>

<div class="three" style="margin-top:16px">
  <div class="panel"><h3>Participants and roles</h3>
    <ul><li><b>Provider.</b> Operates resources and offers them as services, with terms and technical policies.</li>
    <li><b>Consumer.</b> Searches service offerings and uses them, often to build something for end users.</li>
    <li><b>Federator.</b> Runs the shared federation services that let providers and consumers interact.</li>
    <li><b>Resource owner.</b> Holds the rights to a resource that a provider makes available.</li></ul></div>
  <div class="panel"><h3>Offerings, policies and contracts</h3>
    <p>A provider describes each service or dataset in a self-description. Policies say what a consumer may do with it. A consumer can state its own requirements, for example that data must stay in a certain jurisdiction.</p>
    <p>Before anything is exchanged, both sides agree a contract. Gerlach et al. (2024) use this step to record informed consent in a health data space.</p></div>
  <div class="panel"><h3>Trust framework and compliance</h3>
    <p>Claims about a participant or service are issued as verifiable credentials and signed. Trust anchors are the parties accepted as issuers. A Gaia-X Digital Clearing House checks the credentials against the rules (Gaia-X, 2025a).</p>
    <p>The Compliance Document sets those rules: a standard compliance level and three label levels, where a higher level stands for stricter requirements on data protection, security and European control (Gaia-X, 2025b).</p></div>
</div>

<div class="sec-h">The four processes</div>
<p class="sec-sub">How a participant goes from joining to using a service, after Gerlach et al. (2024).</p>
<div class="flow4">
  <div><span class="n">1</span><h4>Participant onboarding</h4><p>An organisation proves who it is and receives a credential that shows it belongs to the federation.</p></div>
  <div><span class="n">2</span><h4>Service onboarding</h4><p>The provider describes its service or dataset, has the description checked and registers it in the catalogue.</p></div>
  <div><span class="n">3</span><h4>Discovery and contract</h4><p>A consumer finds the offering in the catalogue and negotiates a contract with the provider.</p></div>
  <div><span class="n">4</span><h4>Consumption</h4><p>The consumer authenticates with its credential; the provider checks the contract and delivers.</p></div>
</div>

<div class="sec-h">Mapping Gaia-X to the eight roles</div>
<p class="sec-sub">This mapping is an interpretation made for this tool. Gaia-X roles are technical and contractual; the eight roles also separate the right to use data from receiving it, and add the regulator.</p>
<div style="overflow-x:auto"><table class="map">
  <tr><th>Gaia-X concept</th><th>Role in the framework</th><th>Mobility example</th><th>Health example</th></tr>
  <tr><td>Resource owner</td><td>A1 Data Owner</td><td>RiverTram owns its timetables</td><td>Hospitals and the registry decide on reuse</td></tr>
  <tr><td>Provider of a data offering</td><td>A2 Data Provider</td><td>Shared-mobility operators publish availability</td><td>The registry delivers registry data</td></tr>
  <tr><td>Consumer</td><td>A3 Data Consumer</td><td>The travel app receives the feeds</td><td>Researchers receive access to a dataset</td></tr>
  <tr><td>End user of the consumer’s offering</td><td>A4 Data User</td><td>The municipality uses the statistics</td><td>A research group uses data for one approved study</td></tr>
  <tr><td>Provider of infrastructure services</td><td>A5 Technical Infrastructure Provider</td><td>NordConnect runs connectors and identity</td><td>The statistics office runs the secure environment</td></tr>
  <tr><td>Federator</td><td>A6 Orchestrator</td><td>The data space foundation</td><td>The health data hub</td></tr>
  <tr><td>Ecosystem governance, trust anchors, clearing house</td><td>A7 Governance Actor</td><td>Not filled yet: a gap</td><td>The data access committee</td></tr>
  <tr><td>Outside the Gaia-X model: the law it builds on</td><td>A8 Regulator</td><td>Transport and privacy regulators</td><td>Health ministry and privacy authority</td></tr>
</table></div>

<div class="two" style="margin-top:16px">
  <div class="panel"><h3>What Gaia-X adds to a business model</h3>
    <ul><li>It lowers the cost of trusting a new partner, which makes it easier to add actors.</li>
    <li>Credentials, catalogue and compliance services are resources (class B5) that someone has to provide and pay for.</li>
    <li>The federator role needs an orchestration capability (class B8) and a way to capture value.</li></ul>
    <p class="ex">Health example: if the hub runs the catalogue and checks credentials, those services belong in its key resources and in its cost structure.</p></div>
  <div class="panel"><h3>Limits to keep in mind</h3>
    <ul><li>Gaia-X assumes organisations as participants. Gerlach et al. (2024) found that patients, who are not tied to one organisation, were hard to fit in and had to adapt the framework.</li>
    <li>The specifications change between releases, and earlier documents have been replaced by the Compliance Document (Gaia-X, 2025b).</li>
    <li>A compliant data space can still fail if actors see no value in taking part (Heinbach et al., 2024, describe the economic roles that are needed next to the technical ones).</li></ul></div>
</div>

<div class="sec-h">References</div>
<div class="panel refs">
  <p>Gaia-X European Association for Data and Cloud AISBL. (2025a). <i>Gaia-X architecture document</i> (Release 25.11). https://docs.gaia-x.eu/technical-committee/architecture-document/25.11/</p>
  <p>Gaia-X European Association for Data and Cloud AISBL. (2025b). <i>Gaia-X compliance document</i> (Release 25.10). https://docs.gaia-x.eu/policy-rules-committee/compliance-document/25.10/</p>
  <p>Gerlach, B., Hesse, H., Fischer, S., &amp; Leucker, M. (2024). Gaia-X-Med: Experiences with building dataspaces for medical applications. <i>Future Internet, 16</i>(12), Article 463. https://doi.org/10.3390/fi16120463</p>
  <p>Heinbach, C., Gessler, J., Rychlik, H., Stecenko, C., Wieker, H., &amp; Schulz, W. H. (2024). Sharing business data securely: Insights from the European Gaia-X project on technical and economic roles enabling federated data spaces. <i>Journal of Telecommunications and the Digital Economy, 12</i>(4), 66–84. https://doi.org/10.18080/jtde.v12n4.1037</p>
</div>`;
