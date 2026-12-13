import {byId,concepts,frameworkOrders} from './questions.js'
import {sequences} from './sequences.js'
import {cmmCounts,cmmLevels} from './sw-cmm.js'

// Pull comparisons from the same entries used to generate the questions.
const related = new Map()
for (const ids of [
  ['ports:telnet','ports:rdp'],
  ['ports:dns','ports:dot'],
  ['ports:pop3','ports:imap','ports:imaps','ports:submission'],
  ['ports:snmp-query','ports:snmp-trap'],
  ['ports:radius-auth','ports:radius-accounting','ports:radius-tls','ports:tacacs'],
  ['ports:sql-server','ports:docker'],
  ['ports:time','ports:ntp'],
  ['ports:smb','ports:nfs'],
  ['ports:ldap','ports:ldaps','ports:kerberos'],
  ['ports:syslog','ports:secure-syslog'],
  ['iana:well-known','iana:registered','iana:dynamic'],
  ['special-ip:apipa','special-ip:loopback','special-ip:multicast'],
  ['cables:twisted-pair','cables:cat6','cables:cat8'],
  ['cables:cat5','cables:cat5e','cables:cat6a7'],
  ['laws:hipaa','laws:hitech'],
  ['laws:glba','laws:sox','ip-law:glass-steagall'],
  ['laws:ecpa','laws:calea'],
  ['ip-law:fourth','ip-law:privacy-1974'],
  ['privacy:ccpa','privacy:caloppa','privacy:gdpr'],
  ['privacy:pipeda','privacy:pipl','privacy:popia'],
  ['ip-law:uspto','ip-law:loc'],
  ['ip-law:copyright','laws:dmca','ip-law:lanham','ip-law:espionage'],
  ['ip-law:term-copyright','ip-law:term-hire'],
  ['ip-law:term-trademark','ip-law:term-patent','ip-law:term-secret'],
  ['evidence:affidavit','evidence:testimony'],
  ['evidence:parol','evidence:best'],
  ['evidence:hearsay','evidence:business-records'],
  ['nist:800-30','nist:800-37','nist:csf'],
  ['nist:800-53','nist:800-61'],
  ['nist:cobit','nist:sabsa','nist:fedramp'],
  ['nist:iso-27001','nist:iso-27002'],
  ['crypto:des','crypto:3des','crypto:skipjack'],
  ['crypto:rsa','crypto:pgp','crypto:idea'],
  ['crypto:aes','crypto:blowfish'],
  ['eal:eal1','eal:eal2','eal:eal3','eal:eal4'],
  ['eal:eal5','eal:eal6','eal:eal7'],
  ['identity:xacml','identity:saml','identity:spml'],
  ['scap:xccdf','scap:oval','scap:sce'],
  ['scap:cce','scap:cve','scap:cvss','scap:cpe'],
]) {
  for (const id of ids) related.set(id,ids.filter(other => other !== id).map(other => byId.get(other)))
}

const sequenceText = list => list.items.map(([,name]) => name).join(' → ')
const areaCounts = 'Key process area counts · '+cmmCounts.join(' → ')
const cmmSummary = [cmmLevels.map(item => item.name).join(' → '),areaCounts]
const groupPoints = {
  'private-ip':['RFC 1918 addresses are routable within private networks.'],
  sase:[
    'SASE ≈ SD-WAN + SSE.',
    'SD-WAN optimizes traffic routing for connectivity.',
    'SSE centralizes security with ZTNA, CASB, FWaaS and SWG.',
  ],
  intel:['WHAT · CAPEC describes attack patterns.','FORMAT · STIX describes the data.','TRANSPORT · TAXII exchanges it.'],
  vpn:['IPsec · Layer 3 VPN','OpenVPN · TLS','L2TP · PPTP + L2F','The list also includes SSH and PPTP.'],
  interfaces:['APIs, network interfaces, UIs and physical interfaces.','Physical interfaces connect software to physical equipment.'],
  reduction:concepts.filter(item => item.group === 'reduction').map(item => item.name),
}

const portRanges = concepts.filter(c => c.group === 'iana')
function portSummary(entry) {
  const ports = entry.definition.split(/[,/]/).map(Number)
  const range = portRanges.find(item => {
    const [first,last] = item.definition.split('–').map(Number)
    return ports.every(port => port >= first && port <= last)
  })
  return range && `${range.name} · ${range.definition}`
}

function sequencePoints(concept,list) {
  const points = [sequenceText(list)]
  if (list.mnemonic) points.push(list.mnemonic)
  if (concept.role) {
    points.push('1–2 · Management','3–5 · Data owner','6–8 · Administrator / Custodian')
    if (concept.id === 'classification:access') points.push('The administrator grants and manages access.')
  }
  if (concept.group === 'incident') {
    const next = list.items[concept.index+1]
    points.push(next ? `${concept.name} comes before ${next[1]}.` : 'Lessons Learned is the final stage.')
  }
  return points
}

export function studyFeedback(question,correctText) {
  const concept = byId.get(question.id)
  if (!concept) return null
  const source = 'Your study notes'
  if (concept.group === 'cmm') {
    const level = concept.cmmLevel
    return {
      takeaway:level ? `Level ${level.label} · ${level.areas.length} key process areas` : concept.name,
      points:level?.areas.length ? level.areas.map(([,name]) => name) : cmmSummary,
      note:[level?.tip,level?.example].filter(Boolean).join(' '),
      source,
    }
  }
  const list = sequences[concept.group]
  if (list) {
    const details = [concept.definition,concept.name,concept.role].filter(value => value && value !== correctText)
    return {takeaway:[list.name,...details].join(' · '),points:sequencePoints(concept,list),source}
  }
  const framework = frameworkOrders[concept.id]
  if (framework) return {takeaway:concept.name,points:[framework.steps.join(' → ')],source}

  const definition = concept.group === 'ports' && concept.definition !== correctText
    ? 'Port '+concept.definition : concept.definition
  const takeaway = [concept.name,definition].filter(text => text !== correctText).join(' · ')
  const points = []
  if (concept.group === 'ports') {
    const range = portSummary(concept)
    if (range) points.push(range)
    if (concept.id === 'ports:dhcp') points.push('DHCP uses both 67 and 68.')
  }
  if (concept.fullName !== concept.name) points.push(concept.fullName)
  if (concept.note) points.push(concept.note)
  points.push(...(groupPoints[concept.group] ?? []))
  for (const other of related.get(concept.id) ?? []) {
    points.push(`${other.name} · ${other.definition}`)
  }
  return {takeaway,points,source}
}

export function answerComparison(option) {
  const concept = byId.get(option.id)
  if (!concept) return option.explanation
  return option.text === concept.name ? concept.definition : concept.name
}
