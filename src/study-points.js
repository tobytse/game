import {byId,frameworkOrders,incidentStages} from './questions.js'
import {cmmCounts,cmmLevels} from './sw-cmm.js'

const incidentSequence = incidentStages.map(stage => stage.name).join(' → ')
const saseSummary = [
  'SASE ≈ SD-WAN + SSE.',
  'Connectivity: SD-WAN provides optimized traffic routing.',
  'Centralized security: SSE combines ZTNA, CASB, FWaaS, and SWG in your notes.',
]

// Brief paraphrases of the tenth edition. Source labels point to sections
// rather than PDF page numbers, which vary between electronic editions.
const guideSections = [
  ['Ch. 11 · Application Layer Protocols', {
    'ports:telnet':['Terminal access over TCP.','Telnet sends data in cleartext. SSH provides encrypted terminal access.'],
    'ports:dns':['DNS resolves names to addresses.','Port 53 is the conventional DNS port. The notes list DNS over TLS separately on 853.'],
    'ports:dhcp':['UDP 67 is the server port. UDP 68 is the client port.','DHCP assigns IP configuration centrally.'],
    'ports:pop3':['POP3 retrieves mail to the client for local archiving.','IMAP is designed around mail managed on the server.'],
    'ports:imap':['IMAP can fetch message headers and manage messages on the server.','The TLS variant, IMAPS, uses TCP 993.'],
    'ports:snmp-query':['An SNMP agent listens for requests on UDP 161.','The management station listens for traps on UDP 162.'],
    'ports:snmp-trap':['A trap alerts the management station to an event or threshold.','The agent listens for ordinary requests on UDP 161.'],
    'ports:submission':['TCP 587 is used for message submission with STARTTLS.','STARTTLS upgrades an existing SMTP connection to TLS.'],
    'ports:imaps':['IMAPS uses TLS to protect mailbox access.','Standard IMAP uses TCP 143.'],
    'ports:nfs':['NFS provides network file sharing across systems.','This port is for file access. SMTP, POP3, and IMAP handle mail.'],
  }],
  ['Ch. 15 · Port scanning', {
    'ports:rdp':['RDP is Remote Desktop Protocol.','Remember 3389 for remote desktop and 23 for Telnet terminal access.'],
    'ports:sql-server':['The notes pair 1433 and 1434 for Microsoft SQL Server.','The Docker REST API pair in your notes is 2375 and 2376.'],
  }],
  ['Ch. 14 · Kerberos, RADIUS, and TACACS+', {
    'ports:kerberos':['Kerberos uses tickets issued through a Key Distribution Center (KDC).','Accurate clock synchronization matters for ticket validity.'],
    'ports:radius-auth':['UDP 1812 handles authentication and authorization.','UDP 1813 handles accounting.'],
    'ports:radius-accounting':['Accounting tracks access activity on UDP 1813.','Authentication and authorization use UDP 1812.'],
    'ports:radius-tls':['RADIUS with TLS uses TCP 2083.','Pair it with UDP 1812 for authentication and authorization and UDP 1813 for accounting.'],
    'ports:tacacs':['TACACS+ uses TCP 49.','It separates authentication, authorization, and accounting.'],
    'ports:ntp':['NTP synchronizes system clocks.','Clock synchronization matters for services such as Kerberos.'],
  }],
  ['Ch. 13 · LDAP and centralized access control', {
    'ports:ldap':['LDAP lets clients query a directory. Active Directory is one example.','Remember the note pair: LDAP 389, LDAPS 636.'],
  }],
  ['Ch. 11 · Transport Layer Protocols', {
    'iana:well-known':['This range starts at 0 and ends at 1023.','Registered ports start at 1024.'],
    'iana:registered':['IANA maintains registrations for this range.','49151 is the last registered port. The dynamic range begins at 49152.'],
    'iana:dynamic':['Clients often use ports in this range temporarily.','65535 is the highest possible 16-bit port number.'],
  }],
  ['Ch. 12 · Automatic Private IP Addressing and loopback', {
    'special-ip:apipa':['APIPA is IPv4 link-local addressing in 169.254.0.0/16.','It can support local-link communication when a DHCP lease is unavailable.'],
    'special-ip:loopback':['The 127.0.0.0/8 block sends traffic back to the local host.','127.0.0.1 is the usual localhost example.'],
  }],
  ['Ch. 12 · Private IP Addresses', {
    'private-ip:rfc1918-10':['Private range: 10.0.0.0 through 10.255.255.255.','RFC 1918 reserves this range for private networks.'],
    'private-ip:rfc1918-172':['Private range: 172.16.0.0 through 172.31.255.255.','Only second-octet values 16 through 31 qualify in the 172 block.'],
    'private-ip:rfc1918-192':['Private range: 192.168.0.0 through 192.168.255.255.','The /16 fixes the first two octets at 192.168.'],
  }],
  ['Ch. 11 · Table 11.4 and twisted pair', {
    'cables:twisted-pair':['100 m is the typical twisted-pair distance limit.','Signal degradation over distance is called attenuation.'],
    'cables:cat5':['Remember 100 Mbps and 100BASE-TX.','Cat5e is the 1 Gbps cue.'],
    'cables:cat5e':['Remember Gigabit Ethernet (1000BASE-T).','Cat5 is the 100 Mbps cue.'],
    'cables:cat6':['The 10 Gbps example is limited to 55 m in the guide.','The guide lists 1 Gbps as the baseline in its throughput column.'],
    'cables:cat6a7':['The guide’s cable table lists 10 Gbps for both Cat6a and Cat7.','Your Cat6 cue pairs 10 Gbps with 55 m.'],
    'cables:cat8':['The guide lists 40 Gbps. Your notes pair it with 30 m.','Cat6a and Cat7 are the 10 Gbps cues.'],
  }],
  ['Ch. 4 · Laws, Regulations, and Compliance', {
    'laws:ferpa':['Think student education records and access rights.','HIPAA is the protected health information cue.'],
    'laws:hipaa':['Think protected health information (PHI).','HITECH adds breach notification requirements.'],
    'laws:hitech':['Remember electronic health records and breach notification.','The underlying health privacy law is HIPAA.'],
    'laws:sox':['Think public-company financial reporting and internal controls.','GLBA is the financial-customer privacy cue.'],
    'laws:glba':['Think privacy of customers’ information at financial institutions.','SOX is the financial reporting and controls cue.'],
    'laws:coppa':['Age cue: under 13.','Think collection of children’s personal information by online services.'],
    'laws:fisma':['Federal agencies must maintain information security programs.','The 2002 act used Management in its name. The 2014 update used Modernization.'],
    'laws:cfaa':['Think unauthorized access to protected computers.','ECPA is the electronic communications privacy cue.'],
    'laws:ecpa':['Think the privacy of electronic communications.','CALEA concerns lawful interception capabilities.'],
    'laws:calea':['Think telecommunications support for lawful interception.','ECPA is the communications privacy cue.'],
    'laws:dmca':['Think digital copyright and circumvention of copyright protections.','The Lanham Act is the trademark cue.'],
    'privacy:pipeda':['Personal Information Protection and Electronic Documents Act.','Think personal information in Canadian commercial activity.'],
    'privacy:pipl':['Personal Information Protection Law.','Think China and the lawful processing of personal information.'],
    'privacy:popia':['Protection of Personal Information Act.','Think South Africa and conditions for lawful processing.'],
    'privacy:ccpa':['California Consumer Privacy Act.','CCPA is the consumer rights cue. CalOPPA is the online privacy policy cue.'],
    'privacy:gdpr':['General Data Protection Regulation.','Think EU personal data and obligations when transferring it internationally.'],
    'ip-law:uspto':['The U.S. Patent and Trademark Office handles patents and trademarks.','Copyright registration goes through the U.S. Copyright Office.'],
    'ip-law:loc':['The U.S. Copyright Office is part of the Library of Congress.','Patents and trademarks go through the USPTO.'],
    'ip-law:copyright':['Software code can be protected as original expression.','Trademarks protect identifiers for goods and services.'],
    'ip-law:lanham':['Think names or symbols that identify goods and services.','Copyright is the cue for original creative expression.'],
    'ip-law:espionage':['Think theft of trade secrets.','A trade secret’s value depends on keeping the information confidential.'],
    'ip-law:term-copyright':['For joint authorship, the U.S. life-plus-70 term counts from the death of the last surviving author.'],
    'ip-law:term-hire':['Count 95 years from first publication and 120 years from creation. Use whichever term ends earlier.'],
    'ip-law:term-patent':['The U.S. utility patent study cue is 20 years from the filing date.'],
    'ip-law:term-trademark':['A U.S. registration can be renewed in successive 10-year periods if the requirements continue to be met.'],
    'ip-law:term-secret':['Protection can last as long as the information remains secret and the owner takes steps to protect it.'],
    'ip-law:fourth':['Think government searches and seizures.','The Privacy Act of 1974 covers personal records held by federal agencies.'],
    'ip-law:privacy-1974':['The act applies to federal agencies’ personal records.','The Fourth Amendment is the search-and-seizure cue.'],
  }],
  ['Ch. 9 · Threat intelligence sharing', {
    'intel:stix':['STIX gives threat information a structured format.','TAXII defines how structured information is exchanged.'],
    'intel:taxii':['TAXII automates exchange of structured threat information.','STIX describes the information being exchanged.'],
  }],
  ['Ch. 19 · Evidence', {
    'evidence:affidavit':['Think a written statement sworn to be true.','Testimonial evidence is what a witness says under oath.'],
    'evidence:testimony':['Think a witness speaking under oath.','A sworn affidavit is the written statement cue.'],
    'evidence:parol':['Think a final written agreement and an earlier oral promise.','The best evidence rule addresses proving the contents of a document.'],
    'evidence:best':['Think the original document when proving its contents.','Your notes also allow an admissible copy where the rules permit it.'],
    'evidence:hearsay':['Think an out-of-court statement offered to prove what it says.','Routine business records can qualify for an exception.'],
    'evidence:business-records':['A qualifying record is created around the time of the event as part of a regularly conducted activity.','The exception can allow qualifying records into evidence.'],
  }],
  ['Ch. 17 · Incident Management Steps', {
    'incident:detection':['Identify and verify a potential security incident.'],
    'incident:response':['Activate the appropriate response after verifying an incident.'],
    'incident:mitigation':['Contain the incident to limit damage or spread.'],
    'incident:reporting':['Notify the people and organizations that need to know.'],
    'incident:recovery':['Return systems to a functioning, secure state.'],
    'incident:remediation':['Find and address the root cause to prevent recurrence.'],
    'incident:lessons':['Review what worked and what needs to improve.','Feed improvements back into detection and response.'],
  }],
  ['Ch. 14 · Federated identity', {
    'identity:saml':['SAML exchanges assertions about authentication and authorization.','Think signing in across systems through a federation.'],
  }],
  ['Ch. 15 · Describing Vulnerabilities', {
    'scap:scap':['SCAP gives security tools a shared way to describe vulnerabilities and configurations.','Its components cover checklists, assessments, identifiers, and scores.'],
    'scap:xccdf':['XCCDF describes the checklist and what should be checked.','OVAL describes how to test the condition.'],
    'scap:oval':['OVAL describes how to test a security condition.','XCCDF specifies the checklist and what to check.'],
    'scap:cce':['CCE identifies a configuration issue.','CVE identifies a vulnerability.'],
    'scap:cve':['CVE identifies a vulnerability.','CVSS scores its severity.'],
    'scap:cvss':['CVSS expresses vulnerability severity.','CVE identifies the flaw. A score such as 9.8 expresses severity.'],
    'scap:cpe':['CPE identifies an operating system, application, or device.','CVE identifies a vulnerability affecting a platform.'],
  }],
  ['Ch. 15 · Interface Testing', {
    'interfaces:api':['APIs let software modules interact.','Tests should check whether the interface enforces security requirements.'],
    'interfaces:network':['Network interfaces carry data between systems.','Test secure communication, authentication, and error handling.'],
    'interfaces:ui':['Users interact with the program through a UI, including graphical and command-line interfaces.','APIs are interfaces used by software components.'],
    'interfaces:physical':['A physical interface connects software to machinery or other physical equipment.','Failures can have real-world consequences.'],
  }],
  ['Ch. 1 · Security Control Frameworks', {
    'nist:cobit':['COBIT ties enterprise IT governance to business objectives.','Think governance and management of information and technology.'],
    'nist:sabsa':['SABSA starts with business needs and risk.','Think business-driven security architecture.'],
    'nist:fedramp':['FedRAMP concerns security authorization for cloud services used by U.S. federal agencies.','The cue is federal cloud authorization.'],
  }],
  ['Ch. 2 · Risk Management Framework', {
    'nist:rmf-steps':[
      frameworkOrders['nist:rmf-steps'].steps.join(' → '),
      'Prepare sets the context. Monitor tracks the system and its controls on an ongoing basis.',
    ],
  }],
  ['Ch. 6–7 · Cryptography', {
    'crypto:rsa':['RSA uses a public/private key pair.','The factoring cue is the product of two large primes.'],
    'crypto:des':['DES is symmetric and has a 56-bit effective key.','Remember 56 bits for DES and 80 bits for Skipjack.'],
    'crypto:idea':['IDEA is symmetric and uses a 128-bit key.','Early PGP used IDEA for message encryption.'],
    'crypto:3des':['Remember EDE: encrypt, decrypt, encrypt.','3DES applies DES three times.'],
    'crypto:skipjack':['Skipjack is symmetric and uses an 80-bit key.','Think Clipper Chip and key escrow.'],
    'crypto:pgp':['Symmetric encryption protects the message.','Asymmetric encryption protects the symmetric session key.'],
  }],
  ['Ch. 8 · Table 8.4, Common Criteria', {
    'eal:eal1':['Think functional testing and basic confidence in correct operation.'],
    'eal:eal2':['Think structural tests supported by design information and test results.'],
    'eal:eal3':['Think methodical testing and checking, with security engineering beginning at design.'],
    'eal:eal4':['Think methodical design, tests, and review, including independent tests of security functions.'],
    'eal:eal5':['The guide pairs EAL5 with semi-formally verified design and testing.','EAL5 emphasizes specialist security engineering and rigorous planned development.'],
    'eal:eal6':['EAL6 pairs semi-formally verified design and testing with high-assurance security engineering.'],
    'eal:eal7':['The guide describes formal design verification and testing for narrowly focused, high-risk targets.'],
  }],
  ['Ch. 8 · Secure Access Service Edge', {
    'sase:sase':['SASE combines WAN capabilities and network security functions in a cloud-delivered framework.'],
    'sase:ztna':['ZTNA checks the identity and authorization of users and devices before granting access.'],
  }],
]

const guidePoints = new Map(guideSections.flatMap(([source,entries]) =>
  Object.entries(entries).map(([id,points]) => [id,{source:'Official Study Guide, 10th ed. · '+source,points}]),
))

const standardsPoints = {
  'nist:csf-functions': {
    source:'NIST CSF 2.0 · Section 2',
    points:[
      frameworkOrders['nist:csf-functions'].steps.join(' → '),
      'This is the order in the framework’s list. Organizations address the functions concurrently.',
    ],
  },
  'nist:iso-27001': {
    source:'ISO/IEC 27001:2022',
    points:[
      'ISMS means information security management system.',
      '27001 specifies the requirements for establishing, maintaining, and improving an ISMS. 27002 provides control guidance.',
    ],
  },
  'nist:iso-27002': {
    source:'ISO/IEC 27002:2022',
    points:[
      '27002 provides a reference set of information security controls and implementation guidance.',
      '27001 is the requirements standard for the ISMS.',
    ],
  },
}

const notePoints = {
  'ports:dot':['Remember 853 for DNS with TLS and 53 for standard DNS.'],
  'ports:ldaps':['The notes pair LDAPS with 636 and LDAP with 389.'],
  'ports:docker':['Remember the paired ports 2375 and 2376. SQL Server uses the separate 1433/1434 pair.'],
  'ports:smb':['Remember SMB 445 and NFS 2049 as separate file-sharing entries.'],
  'ports:time':['Both Time Protocol and NTP are Layer 7 entries. Remember Time Protocol 37 and NTP 123.'],
  'ports:syslog':['Remember UDP 514 for standard Syslog event logging. Secure Syslog uses TCP 6514 with TLS.'],
  'ports:secure-syslog':['TCP 6514 is the default for Syslog over TLS. Standard Syslog is paired with UDP 514.'],
  'special-ip:multicast':['224.0.0.0/4 is the IPv4 multicast block. Multicast delivers traffic to a group of receivers.'],
  'privacy:caloppa':['CalOPPA is the California online privacy policy cue. CCPA is the consumer privacy rights cue.'],
  'ip-law:glass-steagall':['Remember the historical separation of commercial banking and investment banking.'],
  'intel:capec':['Remember WHAT: common patterns that describe how attacks are performed.'],
  'identity:xacml':['Think DECIDE: an access decision based on attributes (ABAC).'],
  'identity:spml':['Think PROVISION: exchange information to create user accounts.'],
  'scap:sce':['Think execution: run a security-check script. XCCDF describes what to check.'],
  'nist:800-30':['Remember risk assessment for 800-30 and the Risk Management Framework for 800-37.'],
  'nist:800-37':['Remember the Risk Management Framework for 800-37 and risk assessment for 800-30.'],
  'nist:800-53':['Remember security and privacy controls for 800-53 and incident response for 800-61.'],
  'nist:800-61':['Remember incident response for 800-61 and security and privacy controls for 800-53.'],
  'nist:csf':['The notes pair CSF 2.0 with cybersecurity risk management. SP 800-37 is the Risk Management Framework entry.'],
}

export function studyFeedback(question,correctText) {
  const concept = byId.get(question.id)
  if (!concept) return null
  if (concept.group === 'cmm') {
    const level = concept.cmmLevel
    return {
      takeaway:level ? `Level ${level.label} · ${level.areas.length} key process areas` : concept.name,
      points:level ? (level.areas.length ? level.areas.map(([,name]) => name) : [level.summary]) : [
        cmmLevels.map(item => item.name).join(' → '),
        'Key process area counts · '+cmmCounts.join(' → '),
      ],
      note:level?.tip,
      source:'Official Study Guide, 10th ed. · Ch. 20 · Capability Maturity Model',
    }
  }
  const reference = guidePoints.get(concept.id) ?? standardsPoints[concept.id]
  const definition = concept.group === 'ports' && concept.definition !== correctText
    ? 'Port '+concept.definition : concept.definition
  const takeaway = [concept.name,definition].filter(text => text !== correctText).join(' · ')
  const points = concept.group === 'incident' ? [incidentSequence] : concept.group === 'sase' ? [...saseSummary] : []
  if (concept.fullName !== concept.name && concept.fullName !== correctText && concept.fullName !== concept.definition) {
    points.push(concept.fullName)
  }
  points.push(...(reference?.points ?? notePoints[concept.id] ?? [concept.note]))
  return {
    takeaway,
    points:points.filter(Boolean),
    note:reference ? concept.note : '',
    source:reference?.source ?? 'Your study notes',
  }
}

export function answerComparison(option) {
  const concept = byId.get(option.id)
  if (!concept) return option.explanation
  return option.text === concept.name ? concept.definition : concept.name
}
