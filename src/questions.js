import {cmmConcepts,cmmCounts,cmmLevels} from './sw-cmm.js'

const collectionNames = [
  ['ports','Network ports'], ['iana','Port ranges and IANA'],
  ['private-ip','Private IP addresses'], ['special-ip','Special-purpose IP addresses'],
  ['cables','Network cabling'], ['laws','Laws and regulations'], ['privacy','International and regional privacy'],
  ['ip-law','Intellectual property'], ['nist','NIST and security frameworks'], ['crypto','Cryptography'],
  ['eal','Common Criteria EAL'], ['identity','Identity and access standards'], ['intel','Threat intelligence'],
  ['scap','SCAP and components'], ['interfaces','Software interface testing'], ['evidence','Evidence rules'],
  ['incident','Incident management'], ['cmm','Software Capability Maturity Model'], ['sase','SASE and SSE'],
]

// Stable key, name, short answer, optional full name, optional note.
// Based on the supplied study notes and later additions.
const material = {
ports: `
telnet|Telnet|23
dns|DNS|53
dhcp|DHCP|67, 68
pop3|POP3|110
imap|IMAP4|143
rdp|RDP|3389
snmp-query|SNMP|161
snmp-trap|SNMP trap|162
radius-auth|RADIUS Authentication & Authorization|1812
radius-accounting|RADIUS Accounting|1813
radius-tls|RADIUS with TLS|2083
tacacs|TACACS+|49
sql-server|SQL Server|1433/1434
docker|Docker REST API|2375/2376
time|Time Protocol|37||Layer 7
ntp|NTP|123|Network Time Protocol|Layer 7
submission|SMTP submission with STARTTLS|587
dot|DNS with TLS|853
imaps|IMAP with TLS|993
smb|SMB|445
nfs|NFS|2049
ldap|LDAP|389
ldaps|LDAPS|636
kerberos|Kerberos|88
syslog|Syslog|514
secure-syslog|Secure Syslog|6514
`,
iana: `
well-known|Well-known ports|0–1023
registered|Registered ports|1024–49151||Register with IANA.
dynamic|Dynamic or private ports|49152–65535
`,
'private-ip': `
rfc1918-10|10.0.0.0/8|/8
rfc1918-172|172.16.0.0/12|/12
rfc1918-192|192.168.0.0/16|/16
`,
'special-ip': `
apipa|APIPA|169.254.0.0/16|Automatic Private IP Addressing|Local link only.
loopback|Loopback|127.0.0.0/8
multicast|Multicast|224.0.0.0/4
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
ip-law:glass-steagall|Glass-Steagall Act|Separated commercial and investment banking
ip-law:fourth|Fourth Amendment|Unreasonable government searches and seizures||Fundamental privacy rights
ip-law:privacy-1974|Privacy Act of 1974|Privacy of federal agency personal records
`,
privacy: `
pipeda|PIPEDA|Canada
pipl|PIPL|China
popia|POPIA|South Africa
ccpa|CCPA|California
caloppa|CalOPPA|California|California Online Privacy Protection Act|Online privacy policy.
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
loc|U.S. Copyright Office|Copyright registration||Part of the Library of Congress.
copyright|Copyright Law|Protects creative works and software code
laws:dmca|DMCA|Digital copyright protection
lanham|Lanham Act|Protects trademarks
espionage|Economic Espionage Act|Protects trade secrets against theft
term-copyright|Copyright term|Author’s life + 70 years
term-hire|Work made for hire|Shorter of 95 years from publication or 120 from creation
term-patent|Utility patent|20 years from application
term-trademark|Trademark registration|10 years, renewable indefinitely if requirements are met
term-secret|Trade secret|Indefinite while secrecy is maintained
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
business-records|Business Records Exception|Qualifying routine records may be admitted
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
eal5|EAL5|Semi-formal design and verification
eal6|EAL6|High-assurance engineering and semi-formal verification
eal7|EAL7|Formal mathematical verification
`,
sase: `
sase|SASE|SD-WAN + SSE|Secure Access Service Edge
sse|SSE|Centralized security|Security Service Edge
sd-wan|SD-WAN|Optimized traffic routing|Software-defined wide area networking
ztna|ZTNA|Identity-based access|Zero Trust Network Access
casb|CASB|Cloud service security broker|Cloud Access Security Broker
fwaas|FWaaS|Cloud-delivered firewall|Firewall as a Service
swg|SWG|Secure access to the web|Secure Web Gateway
`,
}

export const concepts = collectionNames.flatMap(([group]) => group === 'cmm' ? cmmConcepts :
  material[group].trim().split('\n').map(line => {
    const [key,name,definition,fullName,note] = line.split('|')
    return {id:key.includes(':') ? key : group+':'+key,group,name,definition,fullName:fullName || name,note}
  }),
)
export const collections = collectionNames.map(([id,name]) => ({id,name,total:concepts.filter(c => c.group === id).length}))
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
const ranges = concepts.filter(c => c.group === 'iana')
const isIpTerm = concept => concept.id.startsWith('ip-law:term-')
const comparison = new Set(['XCCDF','OVAL','XACML','STIX','TAXII'])

export function directions(c) {
  const framework = frameworkOrders[c.id]
  if (framework) return framework.steps.map((_,index) => 'order-'+index)
  if (c.id === 'cmm:counts') return ['cmm-counts']
  if (c.cmmArea) return ['cmm-area-level','cmm-level-area']
  if (c.cmmLevel) return ['cmm-level-number','cmm-level-name','cmm-level-count']
  if (c.group === 'interfaces') return c.id === 'interfaces:physical' ? ['membership','reverse'] : ['membership']
  return ['forward', ...(c.id === 'cables:cat6a7' ? [] : ['reverse']),
    ...(c.group === 'incident' ? ['sequence'] : []), ...(c.group === 'iana' ? ['boundary'] : []),
    ...(c.id === 'sase:sse' ? ['sse-components'] : []),
    ...(c.fullName !== c.name ? ['full-name'] : []),
    ...(comparison.has(c.name) ? ['contrast'] : [])]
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
  iana:c => `Range for ${c.name.toLowerCase()}?`,
  'private-ip':c => `Prefix length for ${c.name.split('/')[0]}?`,
  'special-ip':c => `IPv4 block for ${c.name}?`,
  'ip-law':c => isIpTerm(c) ? `U.S. protection term for ${c.name.toLowerCase()}?` : `Main purpose of ${c.name}?`,
  cables:c => c.id === 'cables:twisted-pair' ? 'Typical twisted-pair distance?' : `Listed speed for ${c.name}?`,
  privacy:c => `Jurisdiction for ${c.name}?`,
  incident:c => `Stage number for ${c.name}?`,
  crypto:c => `Match ${c.name} to its study cue.`,
  eal:c => `Study cue for ${c.name}?`,
  sase:c => c.id === 'sase:sase' ? 'What two parts make up SASE?' : `Main role of ${c.name}?`,
}
const reversePrompts = {
  ports:c => `Service for port ${c.definition}?`,
  iana:c => `Port range ${c.definition}?`,
  'private-ip':c => `Which private block uses ${c.definition}?`,
  'special-ip':c => `What is ${c.definition} used for?`,
  'ip-law':c => isIpTerm(c) ? `Which U.S. term? ${c.definition}` : `Which term? ${c.definition}`,
  cables:c => c.id === 'cables:twisted-pair' ? 'Which cable type generally runs 100 m?' : `Which cable is listed at ${c.definition}?`,
  privacy:c => c.id === 'privacy:ccpa' ? 'California consumer privacy law?' :
    c.id === 'privacy:caloppa' ? 'California law requiring an online privacy policy?' : `Privacy law for ${c.definition}?`,
  incident:c => `What is ${c.definition.toLowerCase()}?`,
  interfaces:() => 'Which connects software to equipment?',
  eal:c => `Which EAL? ${c.definition}`,
}

export function makeQuestion(c,direction,pool,random = Math.random) {
  const isIsoStandard = concept => concept.id.startsWith('nist:iso-')
  const sameGroup = pool.filter(option => option.group === c.group && !frameworkOrders[option.id] &&
    (!isIsoStandard(c) || isIsoStandard(option)) && (c.group !== 'ip-law' || isIpTerm(c) === isIpTerm(option)))
  const correct = {id:c.id,text:c.name,correct:true}
  const framework = frameworkOrders[c.id]
  const position = Number(/^order-(\d+)$/.exec(direction)?.[1])
  let prompt, alternatives
  switch (framework?.steps[position] ? 'framework-order' : direction) {
    case 'sse-components':
      prompt = 'Which four services form SSE in the notes?'
      correct.text = 'ZTNA + CASB + FWaaS + SWG'
      alternatives = [
        {text:'SD-WAN + CASB + FWaaS + SWG'},
        {text:'ZTNA + SD-WAN + FWaaS + SWG'},
        {text:'ZTNA + CASB + FWaaS + SD-WAN'},
      ]
      break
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
      alternatives = sameGroup.map(other => ({id:other.id,text:other.definition}))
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
      prompt = `Last port in ${c.name.toLowerCase()}?`
      correct.text = c.definition.split('–')[1]
      alternatives = ranges.map(other => ({text:other.definition.split('–')[1],explanation:other.name + ' · ' + other.definition}))
      break
    case 'membership':
      prompt = 'Which is a software testing interface?'
      alternatives = concepts.filter(other => other.group === 'scap')
        .map(other => ({id:other.id,text:other.name}))
      break
    case 'contrast':
      prompt = `Which term? ${c.definition}`
      alternatives = concepts.filter(other => comparison.has(other.name))
        .map(other => ({id:other.id,text:other.name}))
      break
    default:
      prompt = reversePrompts[c.group]?.(c) ?? `Which term? ${c.definition}`
  }
  alternatives ??= sameGroup.map(other => ({id:other.id,text:other.name}))
  const seen = new Set([correct.text])
  const wrong = shuffle(alternatives,random).filter(other => {
    if (other.id === c.id || seen.has(other.text)) return false
    seen.add(other.text)
    return true
  }).slice(0,3)
  return {id:c.id,direction,prompt,choices:shuffle([correct,...wrong],random)}
}
