export const cmmLevels = [
  {
    name:'Initial',
    areas:[],
    summary:'Software development is ad hoc, with little or no defined process.',
  },
  {
    name:'Repeatable',
    areas:[
      ['requirements','Requirements Management'],
      ['planning','Software Project Planning'],
      ['tracking','Software Project Tracking and Oversight'],
      ['subcontracts','Software Subcontract Management'],
      ['assurance','Software Quality Assurance'],
      ['configuration','Software Configuration Management'],
    ],
    tip:'Requirements, Plan, Track. Vendor, Assurance, Versions.',
  },
  {
    name:'Defined',
    areas:[
      ['process-focus','Organization Process Focus'],
      ['process-definition','Organization Process Definition'],
      ['training','Training Program'],
      ['integrated-management','Integrated Software Management'],
      ['engineering','Software Product Engineering'],
      ['coordination','Intergroup Coordination'],
      ['peer-reviews','Peer Reviews'],
    ],
    tip:'Focus and Define. Train. Manage, Build, Coordinate, Review.',
  },
  {
    name:'Managed',
    areas:[
      ['quantitative-process','Quantitative Process Management'],
      ['quality-management','Software Quality Management'],
    ],
    tip:'Quantity, Quality.',
  },
  {
    name:'Optimizing',
    areas:[
      ['defect-prevention','Defect Prevention'],
      ['technology-change','Technology Change Management'],
      ['process-change','Process Change Management'],
    ],
    tip:'Prevent, Change, Change.',
  },
].map((level,index) => ({...level,number:index+1,label:`${index+1} · ${level.name}`}))

export const cmmCounts = cmmLevels.map(level => level.areas.length)
export const cmmConcepts = [
  {id:'cmm:levels',name:'SW-CMM maturity levels',definition:'Five levels of software process maturity'},
  {id:'cmm:counts',name:'SW-CMM process area counts',definition:'Key process areas by maturity level'},
  ...cmmLevels.flatMap(level => [
    {id:`cmm:level-${level.number}`,name:level.name,definition:`Level ${level.number}`,cmmLevel:level},
    ...level.areas.map(([key,name]) => ({id:'cmm:'+key,name,definition:level.label,cmmLevel:level,cmmArea:true})),
  ]),
].map(concept => ({...concept,group:'cmm',fullName:concept.name}))
