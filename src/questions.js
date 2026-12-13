import {cmmConcepts,cmmCounts,cmmLevels} from './sw-cmm.js'
import {sequences,sequenceConcepts} from './sequences.js'

const collectionNames = [
  ['ports','Network ports'], ['iana','Port ranges and IANA'],
  ['private-ip','Private IP addresses'], ['special-ip','Special-purpose IP addresses'],
  ['cables','Network cabling'], ['laws','Laws and regulations'], ['privacy','International and regional privacy'],
  ['ip-law','Intellectual property'], ['nist','NIST and security frameworks'], ['crypto','Cryptography'],
  ['eal','EAL testing'], ['identity','Identity and access standards'], ['intel','Threat intelligence'],
  ['scap','SCAP and components'], ['interfaces','Software interface testing'], ['evidence','Evidence rules'],
  ['incident',sequences.incident.name], ['cmm','SW-CMM'], ['sase','SASE and SSE'],
  ['reduction','Reduction analysis and decomposition'], ['vpn','VPN protocols'],
  ...Object.entries(sequences).filter(([id]) => id !== 'incident').map(([id,list]) => [id,list.name]),
]

// Stable key, name, short answer, optional full name, optional note.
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
submission|SMTP with TLS|587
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
registered|Registered ports|1024–49151||Register with the Internet Assigned Numbers Authority (IANA).
dynamic|Dynamic or private ports|49152–65535
`,
'private-ip': `
rfc1918-10|10.0.0.0|10.255.255.254
rfc1918-172|172.16.0.0|172.31.255.254
rfc1918-192|192.168.0.0|192.168.255.254
`,
'special-ip': `
apipa|APIPA|169.254.0.0/16||Link-local only.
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
cfaa|CFAA|Unauthorized computer access and related offenses||Computer crime
ecpa|ECPA|Electronic communications privacy||Interception
calea|CALEA|Lawful interception capabilities||Wiretap
ip-law:glass-steagall|Glass-Steagall Act|Separated commercial and investment banking
ip-law:fourth|Fourth Amendment|Protection from unreasonable searches and seizures||Fundamental privacy rights against unreasonable government searches and seizures.
ip-law:privacy-1974|Privacy Act of 1974|Privacy of federal agency personal records
`,
privacy: `
pipeda|PIPEDA|Canada
pipl|PIPL|China
popia|POPIA|South Africa
ccpa|CCPA|California
caloppa|CalOPPA|Online privacy policy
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
copyright|Copyright Law|Protects original creative works and software code
laws:dmca|DMCA|Digital copyright protection||Copyright
lanham|Lanham Act|Protects trademarks
espionage|Economic Espionage Act|Protects trade secrets against theft
term-copyright|Copyright by lifespan|Life + 70 years
term-hire|Copyright from publication or creation|95 years from publication or 120 from creation
term-patent|Utility patent|20 years from application
term-trademark|Trademark registration|10 years, unlimited renewals
term-secret|Trade secret|Indefinite while secrecy is maintained
`,
intel: `
capec|CAPEC|Attack patterns|Common Attack Pattern Enumeration and Classification|Knowledge base of common attack patterns. Describes how attacks are performed.
stix|STIX|Threat intelligence format|Structured Threat Information eXpression|Standard language for machine-readable threat information.
taxii|TAXII|Threat intelligence exchange|Trusted Automated eXchange of Intelligence Information|Protocols and services for automatic data exchange.
`,
evidence: `
affidavit|Sworn Affidavit|Written statement sworn true
testimony|Testimonial Evidence|Witness evidence under oath||“I saw it myself.”
parol|Parol Evidence Rule|Prior oral promise vs. final written contract||An earlier spoken promise generally cannot change the final written terms.
best|Best Evidence Rule|Original or admissible copy||Used to prove what a document says.
hearsay|Hearsay Rule|Secondhand statement offered as truth||“Someone told me X” generally cannot prove X is true. Qualifying routine records may be admitted under the Business Records Exception.
business-records|Business Records Exception|Qualifying routine records may be admitted
`,
identity: `
xacml|XACML|Access decisions|eXtensible Access Control Markup Language|ABAC (Attribute-Based Access Control)
saml|SAML|Sign in across systems|Security Assertion Markup Language|Exchanges authentication and authorization information.
spml|SPML|Create user accounts|Service Provisioning Markup Language|Exchanges user provisioning information.
`,
scap: `
scap|SCAP|Automated vulnerability management|Security Content Automation Protocol|A suite of specifications for vulnerability and security configuration information, measurement and policy compliance evaluation.
xccdf|XCCDF|Define what to check||SSH root login must be disabled.
oval|OVAL|Describe tests with standardized definitions||Check an SSH configuration value.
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
rsa|RSA|Asymmetric public/private key pair||Think of factoring the product of two large primes.
des|DES|Symmetric, 56-bit key
idea|IDEA|Symmetric, 128-bit key in early PGP||Used for message encryption in early PGP.
3des|3DES|Encrypt → Decrypt → Encrypt||Symmetric. Runs DES three times (EDE).
skipjack|Skipjack|Symmetric, 80-bit key · Clipper Chip||Clipper Chip and key escrow.
pgp|PGP|Hybrid encryption||Symmetric encryption protects the message. Asymmetric cryptography protects the session key.
aes|AES|Symmetric, fixed 128-bit block||BitLocker and EFS both use AES. Its block size stays at 128 bits regardless of key size.
blowfish|Blowfish|Symmetric, 64-bit block · 32–448-bit key||Variable key length of 32–448 bits.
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
sase: `
sase|SASE|SD-WAN + SSE
sse|SSE|Centralized security
sd-wan|SD-WAN|Optimized traffic routing||Connectivity
ztna|ZTNA|SSE component
casb|CASB|SSE component
fwaas|FWaaS|SSE component
swg|SWG|SSE component
`,
reduction: `
boundaries|Trust boundaries|Reduction analysis
paths|Data flow paths|Reduction analysis
inputs|Input points|Reduction analysis
operations|Privileged operations|Reduction analysis
stance|Security stance and approach|Reduction analysis
`,
vpn: `
ipsec|IPsec|Layer 3 VPN
ssh|SSH|VPN protocol list
openvpn|OpenVPN|TLS
pptp|PPTP|VPN protocol list
l2tp|L2TP|PPTP + L2F
`,
}

export const concepts = collectionNames.flatMap(([group]) => {
  if (group === 'cmm') return cmmConcepts
  if (sequences[group]) return sequenceConcepts(group)
  return material[group].trim().split('\n').map(line => {
    const [key,name,definition,fullName,note] = line.split('|')
    return {id:key.includes(':') ? key : group+':'+key,group,name,definition,fullName:fullName || name,note}
  })
})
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
const ranges = concepts.filter(c => c.group === 'iana')
const isIpTerm = concept => concept.id.startsWith('ip-law:term-')
const comparison = new Set(['XCCDF','OVAL','XACML','STIX','TAXII'])
const membership = {
  interfaces:{prompt:'Which is a software testing interface?',otherGroups:['scap']},
  reduction:{prompt:'Which belongs to reduction analysis?',otherGroups:['bia','handling']},
  vpn:{prompt:'Which is on the VPN protocol list?',otherGroups:['identity','intel','scap']},
  sase:{prompt:'Which service is part of SSE?',otherGroups:['identity','intel','scap']},
}
const recallPrompts = {
  'crypto:rsa':'Which algorithm involves factoring a product of two primes?',
  'crypto:idea':'Which cipher encrypted messages in early PGP?',
  'crypto:3des':'Which cipher runs DES three times?',
  'crypto:skipjack':'Which cipher goes with the Clipper Chip and key escrow?',
  'crypto:pgp':'Which uses asymmetric encryption for the session key?',
  'crypto:aes':'Which cipher do BitLocker and EFS both use?',
  'crypto:blowfish':'Which cipher has a 32–448 bit key?',
  'special-ip:apipa':'Which entry is link-local?',
  'intel:capec':'Which describes common attack patterns?',
  'intel:stix':'Which gives threat intelligence a machine-readable format?',
  'intel:taxii':'Which automates threat intelligence exchange?',
  'identity:xacml':'Which language makes ABAC decisions?',
  'identity:saml':'Which exchanges authentication and authorization information?',
  'identity:spml':'Which exchanges user provisioning information?',
}
const membershipOnly = new Set([
  'interfaces:api','interfaces:network','interfaces:ui','vpn:ssh','vpn:pptp',
  'sase:ztna','sase:casb','sase:fwaas','sase:swg',
])

export function directions(c) {
  const framework = frameworkOrders[c.id]
  if (framework) return framework.steps.map((_,index) => 'order-'+index)
  if (c.id === 'cmm:counts') return ['cmm-counts']
  if (c.cmmArea) return ['cmm-area-level','cmm-level-area']
  if (c.cmmLevel) return ['cmm-level-number','cmm-level-name','cmm-level-count']
  if (sequences[c.group]) return c.role ? ['forward','reverse','sequence','role'] : ['forward','reverse','sequence']
  if (c.group === 'reduction' || membershipOnly.has(c.id)) return ['membership']
  if (c.id === 'interfaces:physical') return ['membership','reverse']
  const options = ['forward','reverse']
  if (c.group === 'iana') options.push('boundary')
  if (c.group === 'vpn') options.push('membership')
  if (c.id === 'sase:sse') options.push('sse-components')
  if (c.fullName !== c.name) options.push('full-name')
  if (comparison.has(c.name)) options.push('contrast')
  if (recallPrompts[c.id]) options.push('recall')
  if (c.group === 'scap' && c.id !== 'scap:scap') options.push('example')
  if (c.id.startsWith('laws:') && c.id !== 'laws:fisma') options.push('keyword')
  return options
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
  iana:c => c.id === 'iana:registered' ? 'Which port range is registered with IANA?' : `Range for ${c.name.toLowerCase()}?`,
  'private-ip':c => `RFC 1918 notes · ${c.name} to which address?`,
  'special-ip':c => `IPv4 block for ${c.name}?`,
  'ip-law':c => isIpTerm(c) ? `How long? ${c.name}` : `What goes with ${c.name}?`,
  cables:c => c.id === 'cables:twisted-pair' ? 'Typical twisted-pair distance?' : `Listed speed for ${c.name}?`,
  privacy:c => c.id === 'privacy:caloppa' ? 'What does CalOPPA cover?' : `Jurisdiction for ${c.name}?`,
  vpn:c => `Which cue goes with ${c.name} in the VPN notes?`,
  crypto:c => `Match ${c.name} to its study cue.`,
  eal:c => `Study cue for ${c.name}?`,
  sase:c => c.id === 'sase:sase' ? 'What two parts make up SASE?' : `Main role of ${c.name}?`,
}
const reversePrompts = {
  ports:c => `Service for port ${c.definition}?`,
  iana:c => `Port range ${c.definition}?`,
  'private-ip':c => `RFC 1918 notes · which address starts the pair ending ${c.definition}?`,
  'special-ip':c => `What is ${c.definition} used for?`,
  cables:c => c.id === 'cables:twisted-pair' ? 'Which cable type generally runs 100 m?' :
    c.id === 'cables:cat6a7' ? 'Which pair is listed at 10 Gbps?' : `Which cable is listed at ${c.definition}?`,
  privacy:c => c.id === 'privacy:caloppa' ? 'Which law is paired with an online privacy policy?' :
    `Which law is paired with ${c.definition} in the notes?`,
  crypto:c => `Which matches this note? ${c.definition}`,
  vpn:c => `Which VPN entry goes with ${c.definition}?`,
  interfaces:() => 'Which connects software to equipment?',
  eal:c => `Which EAL? ${c.definition}`,
}

function comparable(target,option) {
  if (option.group !== target.group || frameworkOrders[option.id]) return false
  if (target.group === 'vpn' || target.group === 'sase') return !membershipOnly.has(option.id)
  if (target.group === 'privacy') return option.id !== 'privacy:caloppa'
  if (target.group === 'ip-law') return isIpTerm(target) === isIpTerm(option)
  if (target.id.startsWith('nist:iso-')) return option.id.startsWith('nist:iso-')
  // Both Cat6 and Cat6a/7 have a 10 Gbps cue in this list.
  if (target.id.startsWith('cables:cat6')) return !option.id.startsWith('cables:cat6')
  return true
}

export function makeQuestion(c,direction,pool,random = Math.random) {
  const sameGroup = pool.filter(option => comparable(c,option))
  const correct = {id:c.id,text:c.name,correct:true}
  const framework = frameworkOrders[c.id]
  const list = sequences[c.group]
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
      ].map(choice => ({...choice,explanation:'SD-WAN provides connectivity. SSE combines ZTNA, CASB, FWaaS and SWG.'}))
      break
    case 'cmm-counts':
      prompt = 'SW-CMM key process area counts, levels 1 to 5?'
      correct.text = cmmCounts.join(' → ')
      alternatives = [[1,2],[2,3],[3,4]].map(([a,b]) => {
        const counts = [...cmmCounts]
        ;[counts[a],counts[b]] = [counts[b],counts[a]]
        return {text:counts.join(' → '),explanation:'SW-CMM counts · '+correct.text}
      })
      break
    case 'cmm-level-count':
      prompt = `How many key process areas at ${c.cmmLevel.label}?`
      correct.text = String(c.cmmLevel.areas.length)
      alternatives = cmmLevels.map(level => ({text:String(level.areas.length),explanation:level.label}))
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
      alternatives = cmmLevels.map(level => ({text:level.label,explanation:level.areas.map(([,name]) => name).join(' · ') || '0 key process areas'}))
      break
    case 'cmm-level-area':
      prompt = `Which key process area belongs to ${c.cmmLevel.label}?`
      alternatives = cmmConcepts.filter(other => other.cmmArea && other.cmmLevel !== c.cmmLevel)
        .map(other => ({id:other.id,text:other.name}))
      break
    case 'forward': {
      prompt = list ? `${list.label} · ${c.name} is which ${list.unit.toLowerCase()}?` :
        forwardPrompts[c.group]?.(c) ?? `Main purpose of ${c.name}?`
      correct.text = c.definition
      const choices = c.id === 'privacy:caloppa' ? concepts.filter(other => other.group === 'laws') : sameGroup
      alternatives = choices.map(other => ({id:other.id,text:other.definition}))
      break
    }
    case 'full-name': {
      prompt = c.fullName + '?'
      break
    }
    case 'sequence': {
      prompt = c.index ? `${list.label} · what follows ${list.items[c.index-1][1]}?` :
        `${list.label} · what comes before ${list.items[1][1]}?`
      break
    }
    case 'role':
      prompt = `Which role group handles “${c.name}”?`
      correct.text = c.role
      alternatives = sameGroup.map(other => ({text:other.role,explanation:other.name}))
      break
    case 'recall':
      prompt = recallPrompts[c.id]
      break
    case 'example':
      prompt = `Which SCAP component? ${c.note}`
      break
    case 'keyword':
      prompt = `Which law matches “${c.note}”?`
      alternatives = concepts.filter(other => other.id.startsWith('laws:')).map(other => ({id:other.id,text:other.name}))
      break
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
      prompt = membership[c.group].prompt
      alternatives = concepts.filter(other => membership[c.group].otherGroups.includes(other.group))
        .map(other => ({id:other.id,text:other.name}))
      break
    case 'contrast':
      prompt = `Which term? ${c.definition}`
      alternatives = concepts.filter(other => comparison.has(other.name))
        .map(other => ({id:other.id,text:other.name}))
      break
    default:
      prompt = list ? `${list.label} · what is ${c.definition.toLowerCase()}?` :
        reversePrompts[c.group]?.(c) ?? `Which term? ${c.definition}`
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
