/* Fixed parts of the DS-ARVC framework: role categories, resource classes, gap codes. */
const ROLES = [
  {id:'A1', name:'Data Owner', side:false,
   def:'Holds the rights over a dataset and decides on which terms it may be accessed, shared or published.',
   when:'the actor decides whether and how its data may be used.'},
  {id:'A2', name:'Data Provider', side:false,
   def:'Makes data available in the data space: manages the data, publishes descriptions and transfers data to authorised participants.',
   when:'the actor delivers data or publishes dataset descriptions, whether or not it owns the data.'},
  {id:'A3', name:'Data Consumer', side:false,
   def:'Receives data from a provider through the data space, bound by the usage terms. This is the technical receiving side.',
   when:'the actor technically requests or receives data.'},
  {id:'A4', name:'Data User', side:false,
   def:'Has the right to use the data for a defined purpose. Receiving data and being allowed to use it are kept apart.',
   when:'the actor is authorised to use the data for a purpose.'},
  {id:'A5', name:'Technical Infrastructure Provider', side:true,
   def:'Provides the technical means for secure and interoperable exchange: connectors, hosting, identity and trust services, policy enforcement.',
   when:'the actor runs connectors, platforms, identity services or secure environments.'},
  {id:'A6', name:'Orchestrator', side:true,
   def:'Coordinates the data space as an ecosystem: connects participants, coordinates roles and services, supports onboarding.',
   when:'the actor coordinates actors and services instead of providing or consuming data.'},
  {id:'A7', name:'Governance Actor', side:true,
   def:'Sets and maintains the internal rules: access and usage arrangements, responsibilities, compliance and the trust framework.',
   when:'the actor defines or administers the internal rules of the data space.'},
  {id:'A8', name:'Regulator', side:true,
   def:'External legal or supervisory authority whose binding requirements constrain the data space.',
   when:'the actor is an outside authority that sets or enforces binding rules.'}
];
const ROLE = Object.fromEntries(ROLES.map(r => [r.id, r]));

const CLASSES = [
  {id:'B1', name:'Raw data', kind:'data', c:'#3c7fd6',
   def:'Data as first captured, before substantial processing.'},
  {id:'B2', name:'Structured data', kind:'data', c:'#2a68c0',
   def:'Data cleaned, validated and organised into a defined format or schema.'},
  {id:'B3', name:'Interoperable data', kind:'data', c:'#1b509f',
   def:'Data aligned to the shared standards of the data space, so it can be exchanged and combined across organisations.'},
  {id:'B4', name:'Aggregated data', kind:'data', c:'#123a78',
   def:'Group-level summaries, statistics or benchmarks derived from many records.'},
  {id:'B5', name:'Other operand', kind:'operand', c:'#b0710f',
   def:'Non-data resources that are acted upon: infrastructure, funding, standards documents, agreements, catalogues.'},
  {id:'B6', name:'Basic operant (BOR)', kind:'operant', c:'#1a8a5c',
   def:'One discrete building block of knowledge or skill.'},
  {id:'B7', name:'Composite operant (COR)', kind:'operant', c:'#6c4bc4',
   def:'Two or more capabilities combined to deliver one broader function.'},
  {id:'B8', name:'Interconnected operant (IOR)', kind:'operant', c:'#c0457a',
   def:'A higher-order combination whose parts reinforce one another, which makes it hard to imitate (for example ecosystem orchestration).'}
];
const CLS = Object.fromEntries(CLASSES.map(c => [c.id, c]));

const CODES = {
  'D-V1':{n:'Viability gap',k:'v',s:'Taking part costs more than it brings, or the reason to take part is unclear.'},
  'D-V2':{n:'Sustainability threat',k:'v',s:'It may not last because of money, rules, data quality or interest.'},
  'D-V3':{n:'Dependency or imbalance',k:'v',s:'One actor controls something others need, or one actor pays while another gains.'},
  'D-V4':{n:'Rules and permission problem',k:'v',s:'Consent, privacy, ownership or who decides is unclear.'},
  'D-V5':{n:'Standards gap',k:'v',s:'Codes or definitions differ, so data cannot be combined without manual work.'},
  'D-V6':{n:'Trust problem',k:'v',s:'Fear of misuse or too little openness makes actors share less.'},
  'D-O1':{n:'Missing value',k:'o',s:'A benefit the ecosystem could already give, but does not yet.'},
  'D-O2':{n:'New use of resources',k:'o',s:'Existing resources can be combined or used again for a new purpose.'},
  'D-O3':{n:'Role to fill or clarify',k:'o',s:'A role is missing, empty or unclear, and filling it would help.'},
  'D-O4':{n:'Better rules or trust',k:'o',s:'Clearer rules or more trust would make more actors take part.'},
  'D-O5':{n:'Standards gain',k:'o',s:'Shared codes make data easier to compare and cheaper to use.'},
  'D-O6':{n:'New actors',k:'o',s:'Adding actors or data sources would make the ecosystem stronger.'}
};
const STATUSES = {
  open:{l:'Open',cls:'red'}, 'long-term':{l:'Long term',cls:'warn'}, resolved:{l:'Resolved',cls:'ok'}, ignored:{l:'Ignored',cls:''}
};
const STARTS = {
  Actor:'A role is missing or unclear, or an actor is not connected.',
  Resource:'A resource is missing, or exists but is not used.',
  Value:'A value is missing, or what an actor gives and gets is out of balance.'
};

/* Configurational pathways and guiding questions (Table 4.3 of the thesis) and the final evaluative check. */
const PATHWAYS = {
  'A.1':{start:'Actor', order:['Actor','Resource','Value'], when:'Starts from what an actor could contribute and moves to the resources it could mobilise.',
    q:[['What could the actor get and contribute to the ecosystem?','Which relationships would help it make this contribution?'],
       ['Which resources could the actor mobilise?','Which capabilities are already combined, and which still need to be developed or connected?'],
       ['What benefits could these resource combinations enable, and for whom?','How do these benefits address the beneficiary’s needs?']]},
  'A.2':{start:'Actor', order:['Actor','Value','Resource'], when:'Starts from what an actor seeks to achieve and moves first to the value it could offer and expects to experience.',
    q:[['What does the actor seek to achieve through participation?','How do these goals relate to the ecosystem’s shared purpose?'],
       ['What value could the actor offer, and what value does it expect to experience?','How could the exchanges improve its balance of costs and benefits?','What could change this balance over time?'],
       ['Which resources would support the proposed exchanges?','How easily could the actor access these resources or develop the missing capabilities?']]},
  'R.1':{start:'Resource', order:['Resource','Actor','Value'], when:'Starts from what limits the use of a resource and looks for actors that could make it accessible and usable.',
    q:[['What limits the current use of the resource?','Which individual capabilities need to be combined, and which existing CORs or IORs could be used more effectively?'],
       ['Which actors could help make the resource accessible and usable?','How could they organise resource exchange and build trust?'],
       ['What benefits could these actors realise by using their resources together?','How could the costs and benefits be distributed to make participation worthwhile for each actor?']]},
  'R.2':{start:'Resource', order:['Resource','Value','Actor'], when:'Starts from the possible uses of a resource and moves to the value these uses could offer.',
    q:[['What uses could the resource support?','Which additional resources or capabilities would these uses require?'],
       ['What value could be offered through these uses?','Which parts of the required value architecture are already in place, and what still needs to be organised?','How could the proposition be adapted to different beneficiaries or changing needs?'],
       ['Which actors would be needed to provide, combine, govern and use the resources?','How could their contributions be reorganised if a key actor withdrew?']]},
  'V.1':{start:'Value', order:['Value','Actor','Resource'], when:'Starts from what the beneficiary seeks to achieve and looks for the actors that need to contribute.',
    q:[['What does the beneficiary seek to achieve, and how does the offered value help?','What costs and benefits would arise from participation, and how could these be assessed?'],
       ['Which actors need to contribute, including the beneficiary?','How could their contributions and exchanges make participation worthwhile for each of them?'],
       ['Which existing resources and capabilities could support these contributions?','What effort would be needed to access missing resources or develop the required capability combinations?']]},
  'V.2':{start:'Value', order:['Value','Resource','Actor'], when:'Starts from the existing value architecture and asks which resources are missing or underused.',
    q:[['How does the existing value architecture support the offered value?','What needs to change to better support the intended benefit?'],
       ['Which data, capabilities or other resources are missing or underused?','What needs to be acquired, combined or developed to address these issues?','How might technological, market or legal changes affect these resources?'],
       ['Which actors could provide or mobilise the required resources?','What benefits and working arrangements would motivate them to contribute?']]}
};
const FINAL_CHECK = [
  'Are all identified resources classified and linked to the relevant actors?',
  'Does each actor have at least one assigned role, and are all required roles fulfilled?',
  'Is the beneficiary explicitly represented as an actor?',
  'Does each actor interact with at least one other actor?',
  'Does each actor’s value proposition realistically follow from its operand and operant resources?',
  'Does the expected value-in-use address the beneficiary’s needs?',
  'Are the costs and benefits of participation identified for each actor, and can they realistically be balanced?'
];
const THESIS = {author:'Rik van Kruijssen', title:'Business Model Design in Data Spaces: A Configurational Ecosystem-Level Framework',
  place:'Eindhoven University of Technology, MSc Operations Management and Logistics, Information Systems Group, 2026', supervisor:'dr. B. (Baris) Ozkan',
  url:''};   /* put the public link to the thesis here; the button only shows when it is filled */
