// Stable item keys keep progress attached to a stage if its wording changes.
export const sequences = {
  incident: {
    name:'Incident management', label:'Incident management', unit:'Stage',
    items:[
      ['detection','Detection'],
      ['response','Response'],
      ['mitigation','Mitigation'],
      ['reporting','Reporting'],
      ['recovery','Recovery'],
      ['remediation','Remediation'],
      ['lessons','Lessons Learned'],
    ],
  },
  rmm: {
    name:'RMM (Risk Maturity Model)', label:'RMM', unit:'Level',
    items:[
      ['ad-hoc','Ad hoc'],
      ['preliminary','Preliminary'],
      ['defined','Defined'],
      ['integrated','Integrated'],
      ['optimized','Optimized'],
    ],
  },
  samm: {
    name:'SAMM (Software Assurance Maturity Model)', label:'SAMM', unit:'Position',
    items:[
      ['govern','Govern'],
      ['design','Design'],
      ['implement','Implement'],
      ['verification','Verification'],
      ['operation','Operation'],
    ],
  },
  bcp: {
    name:'BCP development', label:'BCP development', unit:'Step',
    items:[
      ['scope','Scope'],
      ['bia','BIA'],
      ['planning','Continuity Planning'],
      ['approval','Approval & Implementation'],
    ],
  },
  bia: {
    name:'BIA', label:'BIA', unit:'Step',
    items:[
      ['priorities','Priorities'],
      ['risks','Risks'],
      ['likelihood','Likelihood'],
      ['impact','Impact'],
      ['resources','Resources'],
    ],
  },
  lifecycle: {
    name:'Data lifecycle', label:'Data lifecycle', unit:'Step',
    items:[
      ['collection','Collection'],
      ['analysis','Analysis'],
      ['usage','Usage'],
      ['retention','Retention'],
      ['destruction','Destruction'],
    ],
  },
  handling: {
    name:'Data handling', label:'Data handling', unit:'Step',
    items:[
      ['classify','Classify'],
      ['label','Label'],
      ['handle','Handle'],
      ['store','Store'],
      ['destroy','Destroy'],
    ],
  },
  cobit: {
    name:'COBIT principles', label:'COBIT list', unit:'Position',
    mnemonic:'Very happy developer drink two expresso',
    items:[
      ['value','Provide Stakeholder Value'],
      ['holistic','Holistic Approach'],
      ['dynamic','Dynamic Governance System'],
      ['distinct','Governance Distinct from Management'],
      ['tailored','Tailored to Enterprise Needs'],
      ['end-to-end','End-to-End Governance System'],
    ],
  },
  classification: {
    name:'Classification process', label:'Classification', unit:'Step',
    items:[
      ['criteria','Set classification criteria','Management'],
      ['owners','Assign data owners','Management'],
      ['classify','Classify data','Data owner'],
      ['controls','Select security controls','Data owner'],
      ['baseline','Select baseline','Data owner'],
      ['tailor','Scope & tailor controls','Administrator / Custodian'],
      ['enforce','Apply & enforce controls','Administrator / Custodian'],
      ['access','Grant & manage access','Administrator / Custodian'],
    ],
  },
  gdpr: {
    name:'GDPR principles', label:'GDPR list', unit:'Position',
    mnemonic:"Lazy People Don't Always Study In Advance",
    items:[
      ['lawfulness','Lawfulness, fairness and transparency'],
      ['purpose','Purpose limitation'],
      ['minimization','Data minimization'],
      ['accuracy','Accuracy'],
      ['storage','Storage limitation'],
      ['integrity','Integrity and confidentiality'],
      ['accountability','Accountability'],
    ],
  },
}

export function sequenceConcepts(group) {
  const {unit,items} = sequences[group]
  return items.map(([key,name,role],index) => ({
    id:group+':'+key,group,name,fullName:name,definition:`${unit} ${index+1}`,index,role,
  }))
}
