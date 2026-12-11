import {cmmConcepts,cmmCounts,cmmLevels} from './sw-cmm.js'

export const collections = [
  ['ports','Network ports',24], ['iana','Port ranges and IANA',4],
  ['private-ip','Private IP addresses',3], ['laws','Laws and standards',11],
  ['privacy','International privacy',5], ['cables','Network cabling',6],
  ['ip-law','Intellectual property and privacy',8], ['intel','Threat intelligence',3],
  ['evidence','Evidence rules',5], ['change','Change management',2],
  ['incident','Incident management',7], ['identity','Identity and access standards',3],
  ['scap','SCAP and components',8], ['interfaces','Software interface testing',4],
  ['nist','NIST and security frameworks',12], ['crypto','Cryptography',6],
  ['eal','Common Criteria EAL',7],
  ['cmm','Software Capability Maturity Model',cmmConcepts.length],
].map(([id,name,total]) => ({id,name,total}))

// Stable key, name, short answer, optional full name, optional note.
// Based on the supplied study notes and later additions.
const material = {
ports: `
telnet|Telnet|23
smtp|SMTP|25
dns|DNS|53
dhcp|DHCP|67, 68
pop3|POP3|110
imap|IMAP4|143
rdp|RDP|3389
snmp-query|SNMP|161
snmp-trap|SNMP trap|162
radius-auth|RADIUS Authentication & Authorization|1812
radius-accounting|RADIUS Accounting|1813
tacacs|TACACS+|49
sql-server|SQL Server|1433/1434
docker|Docker REST API|2375/2376
time|Time Protocol|37||Layer 7
ntp|NTP|123|Network Time Protocol|Layer 7
submission|SMTP with TLS|587
dot|DNS with TLS|853
imaps|IMAP with TLS|993
smb|SMB|445
nfs|NFS|2049
ldap|LDAP|389
ldaps|LDAPS|636
kerberos|Kerberos|88
`,
iana: `
well-known|Well-known ports|0–1023
registered|Registered ports|1024–49151||Register with IANA.
dynamic|Dynamic or private ports|49152–65535
iana|IANA|Internet Assigned Numbers Authority
`,
'private-ip': `
rfc1918-10|10.0.0.0/8|/8
rfc1918-172|172.16.0.0/12|/12
rfc1918-192|192.168.0.0/16|/16
`,
laws: `
ferpa|FERPA|Student educational privacy||School
hipaa|HIPAA|Protected health information||Hospital
hitech|HITECH|Strengthen HIPAA and breach notification||Healthcare technology
sox|SOX|Financial reporting and internal controls||Public company
glba|GLBA|Financial institutions’ customer information||Bank
coppa|COPPA|Online privacy of children under 13||Children
fisma|FISMA|Federal agency information security|Federal Information Security Modernization Act|Agencies must establish and maintain information security programs.
cfaa|CFAA|Unauthorized computer access||Computer crime
ecpa|ECPA|Electronic communications privacy||Interception
calea|CALEA|Lawful interception capabilities||Wiretap
dmca|DMCA|Digital copyright protection||Copyright
`,
privacy: `
pipeda|PIPEDA|Canada
pipl|PIPL|China
popia|POPIA|South Africa
ccpa|CCPA|California
gdpr|GDPR|European Union
`,
cables: `
twisted-pair|Twisted pair|Generally 100 m
cat5|Cat5|100 Mbps
cat5e|Cat5e|1 Gbps
cat6|Cat6|10 Gbps (55 m)
cat6a7|Cat6a / 7|10 Gbps
cat8|Cat8|40 Gbps (30 m)
`,
'ip-law': `
uspto|USPTO|Patents and trademarks|United States Patent and Trademark Office
loc|Library of Congress|Copyright registration
glass-steagall|Glass-Steagall Act|Separated commercial and investment banking
copyright|Copyright Law|Protects creative works and software code
lanham|Lanham Act|Protects trademarks
espionage|Economic Espionage Act|Protects trade secrets against theft
fourth|Fourth Amendment|Unreasonable government searches and seizures||Fundamental privacy rights
privacy-1974|Privacy Act of 1974|Privacy of federal agency personal records
`,
intel: `
capec|CAPEC|Attack patterns|Common Attack Pattern Enumeration and Classification|Knowledge base of common attack patterns. Describes how attacks are performed.
stix|STIX|Threat intelligence format|Structured Threat Information eXpression|Standard language for machine-readable threat information.
taxii|TAXII|Threat intelligence exchange|Trusted Automated eXchange of Intelligence Information|Protocols and services for automatic data exchange.
`,
evidence: `
affidavit|Sworn Affidavit|Written statement sworn true
testimony|Testimonial Evidence|Witness evidence under oath
parol|Parol Evidence Rule|Prior oral promise vs. final written contract
best|Best Evidence Rule|Original or admissible copy||Used to prove what a document says.
hearsay|Hearsay Rule|Secondhand statement offered as truth||Qualifying routine records may be admitted under the Business Records Exception.
`,
change: `
change|Change Control|Develop and finalize changes
release|Release Control|Approve production release||Occurs after changes are finalized.
`,
incident: `
detection|Detection|Stage 1
response|Response|Stage 2
mitigation|Mitigation|Stage 3
reporting|Reporting|Stage 4
recovery|Recovery|Stage 5
remediation|Remediation|Stage 6
lessons|Lessons Learned|Stage 7
`,
identity: `
xacml|XACML|Access decisions|eXtensible Access Control Markup Language|ABAC (Attribute-Based Access Control)
saml|SAML|Sign in across systems|Security Assertion Markup Language|Exchanges authentication and authorization information.
spml|SPML|Create user accounts|Service Provisioning Markup Language|Exchanges user provisioning information.
`,
scap: `
scap|SCAP|Automated vulnerability management|Security Content Automation Protocol|Measurement, policy compliance evaluation and security configuration information.
xccdf|XCCDF|Define what to check||SSH root login must be disabled.
oval|OVAL|Define how to test||Check an SSH configuration value using standardized definitions.
sce|SCE|Run security-check scripts||Run a Bash script.
cce|CCE|Identify configuration issues||SSH root login configuration.
cve|CVE|Identify vulnerabilities||Known SSH software vulnerability.
cvss|CVSS|Score vulnerability severity||9.8 Critical.
cpe|CPE|Identify platforms||Ubuntu Linux.
`,
interfaces: `
api|APIs|Software testing interface
network|Network interfaces|Software testing interface
ui|UIs|Software testing interface
physical|Physical interfaces|Connect software and physical equipment
`,
nist: `
800-30|NIST SP 800-30|Risk Assessment
800-37|NIST SP 800-37|Risk Management Framework
800-53|NIST SP 800-53|Security & Privacy Controls
800-61|NIST SP 800-61|Incident Response
csf|NIST CSF 2.0|Cybersecurity Risk Management
cobit|COBIT|IT Governance & Management
sabsa|SABSA|Business-Driven Security Architecture
fedramp|FedRAMP|US Federal Cloud Security Authorization
csf-functions|NIST CSF 2.0 functions|Six functions
rmf-steps|NIST RMF steps|Seven steps
iso-27001|ISO/IEC 27001|ISMS requirements
iso-27002|ISO/IEC 27002|Information security control guidance
`,
crypto: `
rsa|RSA|Asymmetric key pair||Think of factoring the product of two large primes.
des|DES|Symmetric, 56-bit key
idea|IDEA|Symmetric, 128-bit key||Used for message encryption in early PGP.
3des|3DES|Encrypt → Decrypt → Encrypt||Symmetric. Runs DES three times.
skipjack|Skipjack|Symmetric, 80-bit key||Clipper Chip and key escrow.
pgp|PGP|Hybrid encryption||Symmetric encryption protects the message. Asymmetric cryptography protects the session key.
`,
eal: `
eal1|EAL1|Function
eal2|EAL2|Structure
eal3|EAL3|Systematic testing
eal4|EAL4|Design and review
eal5|EAL5|Semi-formal verification
eal6|EAL6|High-assurance engineering
eal7|EAL7|Formal mathematical verification
`,
}

export const concepts = collections.flatMap(({id:group}) => group === 'cmm' ? cmmConcepts :
  material[group].trim().split('\n').map(line => {
    const [key,name,definition,fullName,note] = line.split('|')
    return {id:group+':'+key,group,name,definition,fullName:fullName || name,note}
  }),
)
export const byId = new Map(concepts.map(concept => [concept.id,concept]))
export const frameworkOrders = {
  'cmm:levels': {label:'SW-CMM',item:'level',steps:cmmLevels.map(level => level.name)},
  'nist:csf-functions': {
    label:'CSF 2.0 list', item:'function',
    steps:['Govern','Identify','Protect','Detect','Respond','Recover'],
  },
  'nist:rmf-steps': {
    label:'RMF', item:'step',
    steps:['Prepare','Categorize','Select','Implement','Assess','Authorize','Monitor'],
  },
}
export const incidentStages = concepts.filter(c => c.group === 'incident')
const ranges = concepts.filter(c => c.group === 'iana' && c.id !== 'iana:iana')
const bounds = {
  'iana:registered':'49151',
  'iana:dynamic':'65535',
}
const comparison = new Set(['XCCDF','OVAL','XACML','STIX','TAXII'])

export function directions(c) {
  const framework = frameworkOrders[c.id]
  if (framework) return framework.steps.map((_,index) => 'order-'+index)
  if (c.id === 'cmm:counts') return ['cmm-counts']
  if (c.cmmArea) return ['cmm-area-level','cmm-level-area']
  if (c.cmmLevel) return ['cmm-level-number','cmm-level-name','cmm-level-count']
  if (c.group === 'interfaces') return c.id === 'interfaces:physical' ? ['membership','reverse'] : ['membership']
  return ['forward', ...(c.id === 'cables:cat6a7' ? [] : ['reverse']),
    ...(c.group === 'incident' ? ['sequence'] : []), ...(bounds[c.id] ? ['boundary'] : []),
    ...(c.fullName !== c.name ? ['full-name'] : []),
    ...(comparison.has(c.name) ? ['contrast'] : []),
    ...(c.id === 'change:release' ? ['after-finalization'] : [])]
}

export function shuffle(items, random = Math.random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i],result[j]] = [result[j],result[i]]
  }
  return result
}

const forwardPrompts = {
  ports:c => `Port for ${c.name}?`,
  iana:c => c.id === 'iana:iana' ? 'Which range has the IANA registration note?' : `Range for ${c.name.toLowerCase()}?`,
  'private-ip':c => `Prefix length for ${c.name.split('/')[0]}?`,
  cables:c => c.id === 'cables:twisted-pair' ? 'Typical twisted-pair distance?' : `Listed speed for ${c.name}?`,
  privacy:c => `Jurisdiction for ${c.name}?`,
  incident:c => `Stage number for ${c.name}?`,
  crypto:c => `Match ${c.name} to its study cue.`,
  eal:c => `Study cue for ${c.name}?`,
}
const reversePrompts = {
  ports:c => `Service for port ${c.definition}?`,
  iana:c => c.id === 'iana:iana' ? 'Internet Assigned Numbers Authority?' : `Port range ${c.definition}?`,
  'private-ip':c => `Which private block uses ${c.definition}?`,
  cables:c => c.id === 'cables:twisted-pair' ? 'Which cable type generally runs 100 m?' : `Which cable is listed at ${c.definition}?`,
  privacy:c => `Privacy law for ${c.definition}?`,
  incident:c => `What is ${c.definition.toLowerCase()}?`,
  interfaces:() => 'Which connects software to equipment?',
  eal:c => `Which EAL? ${c.definition}`,
}

export function makeQuestion(c,direction,pool,random = Math.random) {
  const isIsoStandard = concept => concept.id.startsWith('nist:iso-')
  const sameGroup = pool.filter(option => option.group === c.group && !frameworkOrders[option.id] &&
    (!isIsoStandard(c) || isIsoStandard(option)))
  const correct = {id:c.id,text:c.name,correct:true}
  const framework = frameworkOrders[c.id]
  const position = Number(/^order-(\d+)$/.exec(direction)?.[1])
  let prompt, alternatives, excluded
  switch (framework?.steps[position] ? 'framework-order' : direction) {
    case 'cmm-counts':
      prompt = 'SW-CMM key process area counts, levels 1 to 5?'
      correct.text = cmmCounts.join(' → ')
      alternatives = [[1,2],[2,3],[3,4]].map(([a,b]) => {
        const counts = [...cmmCounts]
        ;[counts[a],counts[b]] = [counts[b],counts[a]]
        return {text:counts.join(' → ')}
      })
      break
    case 'cmm-level-count':
      prompt = `How many key process areas at ${c.cmmLevel.label}?`
      correct.text = String(c.cmmLevel.areas.length)
      alternatives = cmmCounts.map(count => ({text:String(count)}))
      break
    case 'cmm-level-number':
      prompt = `SW-CMM level number for ${c.name}?`
      correct.text = c.definition
      alternatives = cmmLevels.map(level => ({text:`Level ${level.number}`,explanation:level.name}))
      break
    case 'cmm-level-name':
      prompt = `What is SW-CMM ${c.definition.toLowerCase()} called?`
      alternatives = cmmLevels.map(level => ({id:`cmm:level-${level.number}`,text:level.name}))
      break
    case 'cmm-area-level':
      prompt = `SW-CMM level for ${c.name}?`
      correct.text = c.cmmLevel.label
      alternatives = cmmLevels.map(level => ({text:level.label}))
      break
    case 'cmm-level-area':
      prompt = `Which key process area belongs to ${c.cmmLevel.label}?`
      alternatives = cmmConcepts.filter(other => other.cmmArea && other.cmmLevel !== c.cmmLevel)
        .map(other => ({id:other.id,text:other.name}))
      break
    case 'forward': {
      prompt = forwardPrompts[c.group]?.(c) ?? `Main purpose of ${c.name}?`
      correct.text = c.definition
      alternatives = sameGroup.filter(other => c.group !== 'iana' || other.id !== 'iana:iana')
        .map(other => ({id:other.id,text:other.definition}))
      if (c.id === 'iana:iana') {
        correct.text = 'Registered ports'
        alternatives = ranges.map(other => ({id:other.id,text:other.name}))
      }
      break
    }
    case 'full-name': {
      prompt = c.fullName + '?'
      break
    }
    case 'sequence': {
      const index = incidentStages.indexOf(c)
      prompt = index ? `What follows ${incidentStages[index-1].name}?` : 'What comes before Response?'
      break
    }
    case 'framework-order': {
      const {label,item,steps} = framework
      prompt = position ? `${label}: what follows ${steps[position-1]}?` : `${label}: first ${item}?`
      correct.text = steps[position]
      alternatives = steps.map((text,index) => ({text,explanation:`${label}, position ${index+1}.`}))
      break
    }
    case 'boundary':
      prompt = c.id === 'iana:registered' ? 'Last registered port?' : 'Last dynamic or private port?'
      correct.text = bounds[c.id]
      alternatives = ranges.flatMap(other => other.definition.split('–')
        .filter(value => value !== correct.text)
        .map(value => ({text:value,explanation:other.name + ' · ' + other.definition})))
      break
    case 'membership':
      prompt = 'Which is a software testing interface?'
      alternatives = concepts.filter(other => other.group === 'scap')
        .map(other => ({id:other.id,text:other.name}))
      break
    case 'after-finalization':
      prompt = 'Which phase comes after finalization?'
      break
    case 'contrast':
      prompt = `Which term? ${c.definition}`
      alternatives = concepts.filter(other => comparison.has(other.name))
        .map(other => ({id:other.id,text:other.name}))
      break
    default:
      prompt = reversePrompts[c.group]?.(c) ?? `Which term? ${c.definition}`
      if (c.group === 'iana' && c.id !== 'iana:iana') excluded = 'iana:iana'
      if (c.id === 'iana:iana') {
        alternatives = concepts.filter(other => other.fullName !== other.name)
          .map(other => ({id:other.id,text:other.name}))
      }
  }
  alternatives ??= sameGroup.filter(other => other.id !== excluded).map(other => ({id:other.id,text:other.name}))
  const seen = new Set([correct.text])
  const wrong = shuffle(alternatives,random).filter(other => {
    if (other.id === c.id || seen.has(other.text)) return false
    seen.add(other.text)
    return true
  }).slice(0,3)
  return {id:c.id,direction,prompt,choices:shuffle([correct,...wrong],random)}
}
