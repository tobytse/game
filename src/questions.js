export const collections = [
  ['ports','Network ports',24], ['iana','Port classifications and IANA',4],
  ['private-ip','Private IP addresses',3], ['laws','Laws and standards',11],
  ['privacy','International privacy',5], ['cables','Network cabling',6],
  ['ip-law','Intellectual property and privacy',8], ['intel','Threat intelligence',3],
  ['evidence','Evidence rules',5], ['change','Change management',3],
  ['incident','Incident management',7], ['identity','Identity and access standards',3],
  ['scap','SCAP and components',8], ['interfaces','Software interface testing',4],
  ['nist','NIST and security frameworks',8], ['crypto','Cryptography',6],
  ['eal','Common Criteria EAL',7],
].map(([id,name,total]) => ({id,name,total}))

// Each line contains a stable key, concept, answer, practical clue and memory tip.
const material = {
ports: `
telnet|Telnet|23|Open a legacy plaintext remote terminal.|明文終端是 23。
smtp|SMTP relay|25|Relay outgoing mail between mail servers.|伺服器轉信 25。
dns|DNS|53|Resolve a hostname via the traditional unencrypted naming service.|名稱查詢 53。
dhcp|DHCP|67/68|Assign an IPv4 lease over UDP from server port 67 to client port 68.|伺服器 67，客戶端 68。
pop3|POP3|110|Download email from a mailbox using the classic retrieval protocol commonly configured to remove the server copy after download.|POP 下載信件 110。
imap|IMAP4|143|Use the standard port of the mail retrieval protocol that keeps message state and folders on the server, without implicit TLS.|IMAP 同步 143。
rdp|RDP|3389|Connect to a Windows Remote Desktop session on its default port.|遠端桌面 3389。
snmp-query|SNMP queries|161|Poll a managed device for monitoring data.|查詢 161。
snmp-trap|SNMP traps|162|Receive unsolicited alerts from managed devices.|主動告警 162。
radius-auth|RADIUS authentication and authorization|1812|Within the 1812/1813 AAA service pair, select the operation that validates credentials and determines access.|驗證 1812。
radius-accounting|RADIUS accounting|1813|Within the 1812/1813 AAA service pair, choose the operation that logs session duration and connection statistics.|計費 1813。
tacacs|TACACS+|49/TCP|Manage device administrators through the protocol that uses TCP and separates authentication, authorization and accounting.|設備管理走 TCP 49。
sql-server|SQL Server and SQL Server Browser|1433/TCP and 1434/UDP|Reach a default database instance and discover named instances via the browser service, respectively.|資料庫 1433，探索 1434。
docker|Docker REST API (plaintext / TLS)|2375/2376|Compare the conventional plaintext and TLS daemon API ports, in that order.|2375 明文，2376 加密。
time|Time Protocol|37|Get a simple Layer 7 time value as seconds since 1900.|舊時間協定 37。
ntp|NTP|123|Keep system clocks aligned over a network using a hierarchical time source and UDP.|校時 123。
submission|SMTP message submission|587|Submit outgoing mail from a client on the standard submission port, often using STARTTLS.|用戶寄信 587。
dot|DNS over TLS|853|Encrypt DNS using dedicated TLS transport rather than HTTPS.|專用 TLS 查詢 853。
imaps|IMAPS|993|Synchronize remote mailbox folders using the port that starts with an encrypted TLS session.|加密收信 993。
smb|SMB|445|Access Windows file and printer shares without a NetBIOS session.|Windows 分享 445。
nfs|NFS|2049|Mount a remote file system using the classic Unix file-sharing protocol.|Unix 檔案共享 2049。
ldap|LDAP|389|A directory client opens a plain TCP connection, then sends a StartTLS request to begin the TLS handshake.|389 先連線，再用 StartTLS 啟動加密。
ldaps|LDAPS|636|A directory client starts the TLS handshake immediately after opening the TCP connection, before sending any directory protocol messages.|636 一連線就開始 TLS。
kerberos|Kerberos|88|Use a key distribution center to obtain a ticket-granting ticket for network authentication.|票證驗證 88。
`,
iana: `
well-known|Well-known ports|0–1023|Classify reserved system port 0 and the highest system port, 1023.|0 到 1023 為系統埠。
registered|Registered ports|1024–49151|Classify port 49151 under the IANA user port range.|49151 仍是註冊埠。
dynamic|Dynamic or private ports|49152–65535|Classify the IANA range starting at 49152 and ending at 65535.|49152 開始，65535 截止。
iana|IANA|Internet Assigned Numbers Authority|Identify the organization that manages global Internet protocol parameter registries.|負責網際網路編號登記。
`,
'private-ip': `
rfc1918-10|10.0.0.0/8|10.0.0.0–10.255.255.255|Identify the RFC 1918 block containing 10.255.255.255.|10 開頭全屬私有。
rfc1918-172|172.16.0.0/12|172.16.0.0–172.31.255.255|Identify the RFC 1918 block containing 172.31.255.255 but excluding 172.32.0.0.|172 的第二段限 16 到 31。
rfc1918-192|192.168.0.0/16|192.168.0.0–192.168.255.255|Identify the RFC 1918 block containing 192.168.255.255 but excluding 192.169.0.0.|192.168 才是私有。
`,
laws: `
ferpa|FERPA|Family Educational Rights and Privacy Act|A covered school handles access to student education records.|學生教育紀錄。
hipaa|HIPAA|Health Insurance Portability and Accountability Act|A covered healthcare provider safeguards protected health information under the Privacy Rule.|醫療資料保護。
hitech|HITECH|Health Information Technology for Economic and Clinical Health Act|Identify the law that strengthened HIPAA enforcement and added breach notification requirements.|強化 HIPAA 與外洩通報。
sox|SOX|Sarbanes–Oxley Act|A public company evaluates controls over financial reporting.|上市公司財報內控。
glba|GLBA|Gramm–Leach–Bliley Act|A financial institution safeguards customers’ nonpublic personal information.|金融客戶資料。
coppa|COPPA|Children’s Online Privacy Protection Act|A covered online service is directed to children under 13.|未滿十三歲的網路隱私。
fisma|FISMA (2014)|Federal Information Security Modernization Act|A U.S. federal agency updates its information security program under the 2014 law. The 2002 law used “Management” in its title.|2014 是現代化，2002 是管理。
cfaa|CFAA|Computer Fraud and Abuse Act|U.S. prosecutors charge unauthorized access to a protected computer.|非法電腦存取。
ecpa|ECPA|Electronic Communications Privacy Act|Determine which U.S. law governs interception and access to stored electronic communications.|電子通訊隱私。
calea|CALEA|Communications Assistance for Law Enforcement Act|A covered telecom carrier maintains technical capabilities for authorized interception.|電信業者依法支援攔截。
dmca|DMCA|Digital Millennium Copyright Act|Identify the U.S. law providing copyright takedown procedures and anti-circumvention provisions.|數位著作權與下架。
`,
privacy: `
pipeda|PIPEDA|Personal Information Protection and Electronic Documents Act|A Canadian company assesses federal privacy obligations for commercial activities.|加拿大商業個資法。|Canada
pipl|PIPL|Personal Information Protection Law|Assess statutory obligations for processing personal information in mainland China.|中國個資保護法。|China
popia|POPIA|Protection of Personal Information Act|A South African organization reviews its duties when processing personal information.|南非個資法。|South Africa
ccpa|CCPA|California Consumer Privacy Act|A covered business handles a California resident’s request to opt out of sale or sharing.|加州消費者隱私。|California
gdpr|GDPR|General Data Protection Regulation|A controller assesses personal data processing under the EU’s general data protection regulation.|歐盟通用資料保護。|European Union
`,
cables: `
cat5|Cat5|100 Mbps in the study comparison|Choose the legacy category conventionally associated with Fast Ethernet in this comparison.|Cat5 記快速乙太網。
cat5e|Cat5e|1 Gbps in the study comparison|Choose the enhanced version of Category 5 commonly used for gigabit links.|e 是增強版，支援千兆。
cat6|Cat6|1 Gbps; 10 Gbps up to about 55 m in suitable conditions|Choose Category 6 without the augmented rating for a short 10GBASE-T link.|普通 Cat6 萬兆約 55 公尺。
cat6a7|Cat6a / Cat7|10 Gbps in the study comparison|Pick the pair grouping augmented Category 6 with Category 7.|6a 和 7 都記萬兆。
cat8|Cat8|Up to 40 Gbps; 30 m channel|Choose the category suited to short 25/40GBASE-T data center links.|Cat8 四十千兆，30 公尺為補充。
twisted-pair|Typical twisted-pair Ethernet channel|100 m|Recall the general copper Ethernet channel distance, including patch cords.|常見通道上限 100 公尺。
`,
'ip-law': `
uspto|USPTO|United States Patent and Trademark Office|File a U.S. patent application or apply to register a federal trademark.|專利與商標。
loc|Library of Congress|Copyright registration through the U.S. Copyright Office|Locate the institution that houses the U.S. Copyright Office.|國會圖書館下設版權局。
glass-steagall|Glass–Steagall Act|Historical separation of commercial and investment banking|Identify the historical U.S. restrictions that separated deposit-taking from securities activities.|商業與投資銀行分隔。
copyright|Copyright law|Protects original creative expression, including software code|Protect actual source code as expression of an idea.|保護表達與程式碼。
lanham|Lanham Act|Federal trademark protection|Bring a U.S. federal claim over a confusingly similar brand mark.|聯邦商標保護。
espionage|Economic Espionage Act|Protects trade secrets against theft|Prosecute theft of a company’s trade secret under U.S. federal criminal law.|營業秘密遭竊。
fourth|Fourth Amendment|Protection against unreasonable government searches and seizures|Evaluate the constitutionality of a government search.|限制政府不合理搜索。
privacy-1974|Privacy Act of 1974|Personal records maintained by U.S. federal agencies|Request access to a record about yourself held in a federal agency system of records.|聯邦機關個人檔案。
`,
intel: `
capec|CAPEC|Common Attack Pattern Enumeration and Classification|Look up a catalog describing how common attack patterns work.|攻擊樣式：做什麼和怎麼做。
stix|STIX|Structured Threat Information eXpression|Represent indicators and threat relationships in a structured language.|情報格式。
taxii|TAXII|Trusted Automated eXchange of Intelligence Information|Automate exchange of threat intelligence between systems.|情報傳輸。
`,
evidence: `
affidavit|Sworn affidavit|Written statement sworn to be true|Submit a written account declarant swore to before an authorized officer.|書面宣誓。
testimony|Testimonial evidence|Witness testimony under oath|Have a witness testify under oath in court.|證人當庭宣誓作證。
parol|Parol evidence rule|Earlier oral terms generally cannot contradict a final integrated written contract|A party tries to contradict a final signed contract with an earlier oral promise.|先前口頭承諾不得推翻整合書約。
best|Best evidence rule|Original document or admissible duplicate when proving its contents|Offer a document itself to prove what it says.|證明內容，提交原件或可採副本。
hearsay|Hearsay rule|Out-of-court statement offered for its truth|A party offers an outside statement for its truth. Qualifying routine records may fall under the business records exception.|傳聞重在證明內容為真；例行紀錄可能例外。
`,
change: `
request|Request Control|Evaluate and prioritize requested changes|Log a change request and decide whether it warrants development.|先整理、評估、排優先。
change|Change Control|Develop, test, document and finalize changes|Implement and validate an approved change before seeking release approval.|開發、測試、記錄、定稿。
release|Release Control|Approve finalized changes for production release|Authorize an already finalized, tested change for production.|定稿後核准上線。
`,
incident: `
detection|Detection|Stage 1|Identify signs that an incident has occurred.|第一，偵測。
response|Response|Stage 2|Activate the response plan and mobilize after detection.|第二，啟動應變。
mitigation|Mitigation|Stage 3|Limit immediate harm by isolating affected systems.|第三，減少損害。
reporting|Reporting|Stage 4|Provide incident notifications to the relevant parties.|第四，通報。
recovery|Recovery|Stage 5|Restore affected systems and business operations to service.|第五，恢復運作。
remediation|Remediation|Stage 6|Fix the underlying weakness to prevent recurrence.|第六，修補根因。
lessons|Lessons Learned|Stage 7|Review what happened and identify improvements for future incidents.|第七，經驗回顧。
`,
identity: `
xacml|XACML|eXtensible Access Control Markup Language|Express an attribute-based policy used to make authorization decisions.|決定能不能存取。
saml|SAML|Security Assertion Markup Language|Exchange assertions between an identity provider and service provider for federated sign-in.|傳遞身分斷言，支援登入。
spml|SPML|Service Provisioning Markup Language|Exchange provisioning requests to create or remove user accounts.|建立或撤銷帳號。
`,
scap: `
scap|SCAP|Security Content Automation Protocol|Use a suite of standards to automate configuration, compliance and vulnerability assessment.|自動化評估的整套規格。
xccdf|XCCDF|Extensible Configuration Checklist Description Format|Describe the checklist rule that says SSH root login must be disabled.|定義要檢查什麼。
oval|OVAL|Open Vulnerability and Assessment Language|Express a machine-readable test for whether the SSH setting meets the expected value.|定義如何檢查。
sce|SCE|Script Check Engine|Run a script to evaluate an SSH rule in an OpenSCAP check.|執行檢查腳本。
cce|CCE|Common Configuration Enumeration|Identify a configuration issue such as a root-login setting using a standard configuration ID.|設定項目識別碼。
cve|CVE|Common Vulnerabilities and Exposures|Assign a standardized identifier to a publicly disclosed SSH vulnerability.|漏洞識別碼。
cvss|CVSS|Common Vulnerability Scoring System|Express the severity of a vulnerability as a standardized score.|漏洞嚴重度分數。
cpe|CPE|Common Platform Enumeration|Identify the affected operating system or software platform using a structured name.|平台識別名稱。
`,
interfaces: `
api|APIs|Application Programming Interfaces|Test service function inputs and outputs in software-to-software interaction.|程式對程式。
network|Network interfaces|Network communication between systems|Test packet handling and connection behavior over a network link.|系統間的網路通訊。
ui|UIs|User Interfaces|Test how a person interacts with a form, screen or control.|人與軟體互動。
physical|Physical interfaces|Software interaction with physical equipment|Test software sending commands directly to a connected sensor or actuator.|軟體對實體設備。
`,
nist: `
800-30|NIST SP 800-30|Risk Assessment|Find NIST guidance for conducting risk assessments.|30 做風險評估。
800-37|NIST SP 800-37|Risk Management Framework|Find the NIST guide for applying the RMF lifecycle.|37 用風險管理框架。
800-53|NIST SP 800-53|Security and Privacy Controls|Find the catalog of security and privacy controls for information systems and organizations.|53 查安全與隱私控制。
800-61|NIST SP 800-61|Incident Response|Find NIST guidance covering cybersecurity incident response.|61 處理資安事件。
csf|NIST CSF 2.0|Govern, Identify, Protect, Detect, Respond, Recover|Organize cybersecurity risk management around the six CSF functions, including Govern.|治理、識別、保護、偵測、應變、復原。
cobit|COBIT|Control Objectives for Information and Related Technologies|Use an ISACA framework for governance and management of enterprise IT.|企業 IT 治理與管理。
sabsa|SABSA|Sherwood Applied Business Security Architecture|Derive security architecture from business requirements.|以業務需求推導安全架構。
fedramp|FedRAMP|Federal Risk and Authorization Management Program|Standardize security assessment and authorization of cloud services for U.S. federal use.|美國聯邦雲端授權。
`,
crypto: `
rsa|RSA|Asymmetric public/private key pair based on the difficulty of factoring large composites|Use the asymmetric algorithm named after Rivest, Shamir and Adleman.|公私鑰，基於大整數分解。
des|DES|Data Encryption Standard; 56-bit effective symmetric key|Recognize the historical symmetric standard using a 56-bit effective key.|歷史演算法，有效金鑰 56 位元。
idea|IDEA|International Data Encryption Algorithm; 128-bit symmetric key|Identify a 128-bit symmetric cipher used to encrypt messages in early PGP.|128 位元，早期 PGP 使用。
3des|3DES|Triple Data Encryption Standard; Encrypt → Decrypt → Encrypt|Identify the historical three-pass DES construction using the EDE sequence.|三重 DES：加密、解密、加密。
skipjack|Skipjack|80-bit symmetric key|Identify the historical cipher used in the Clipper Chip key-escrow system.|保管金鑰的晶片，80 位元。
pgp|PGP|Pretty Good Privacy; hybrid encryption|Use symmetric encryption for the message and protect its session key using asymmetric cryptography.|對稱加密訊息，非對稱保護工作階段金鑰。
`,
eal: `
eal1|EAL1|Functionally tested|Identify the entry-level Common Criteria package focused on functional testing.|第 1 級著重功能測試。
eal2|EAL2|Structurally tested|Find the level between functional testing and methodical testing and checking.|第 2 級著重結構測試。
eal3|EAL3|Methodically tested and checked|Find the level immediately before methodical design, testing and review.|第 3 級有系統地測試與檢查。
eal4|EAL4|Methodically designed, tested and reviewed|Find the assurance package that adds methodical design and review before the semi-formal levels.|第 4 級有系統地設計、測試、審查。
eal5|EAL5|Semi-formally designed and tested|Select the assurance level requiring semi-formal design and testing, before the semi-formally verified design level.|第 5 級是半形式化設計與測試。
eal6|EAL6|Semi-formally verified design and tested|Find the assurance package one level below formally verified design and tested.|第 6 級是半形式化驗證設計與測試。
eal7|EAL7|Formally verified design and tested|Find the highest Common Criteria assurance package, requiring formally verified design and testing.|第 7 級是形式化驗證設計與測試。
`,
}

const supplemental = {
 'private-ip:rfc1918-10': ['Which is the first address in the RFC 1918 10/8 block?', '10.0.0.0', ['9.255.255.255','11.0.0.0']],
 'private-ip:rfc1918-172': ['Which address is private under RFC 1918?', '172.16.0.0', ['172.15.255.255','172.32.0.0','172.33.0.0']],
 'private-ip:rfc1918-192': ['Which address is inside the 192.168.0.0/16 private block?', '192.168.255.255', ['192.167.255.255','192.169.0.0','192.169.0.1']],
 'iana:dynamic': ['Which is the highest valid port in the dynamic/private range?', '65535', ['49151','49152','65536']],
 'iana:registered': ['Which is the last registered/user port before the dynamic/private range?', '49151', ['1023','49152','65535']],
 'laws:fisma': ['Which word distinguishes the 2014 FISMA title from the 2002 law?', 'Modernization', ['Management','Measurement','Mitigation']],
}
const names = {
 'ports:telnet':'Telnet', 'ports:pop3':'Post Office Protocol version 3',
 'ports:imap':'Internet Message Access Protocol version 4', 'ports:smtp':'Simple Mail Transfer Protocol relay',
 'ports:dns':'Domain Name System','ports:dhcp':'Dynamic Host Configuration Protocol',
 'ports:rdp':'Remote Desktop Protocol','ports:ntp':'Network Time Protocol',
 'ports:snmp-query':'Simple Network Management Protocol queries','ports:snmp-trap':'Simple Network Management Protocol traps',
 'ports:radius-auth':'Remote Authentication Dial-In User Service authentication and authorization',
 'ports:radius-accounting':'Remote Authentication Dial-In User Service accounting',
 'ports:tacacs':'Terminal Access Controller Access-Control System Plus',
 'ports:submission':'Simple Mail Transfer Protocol message submission',
 'ports:imaps':'Internet Message Access Protocol over implicit TLS',
 'ports:smb':'Server Message Block','ports:nfs':'Network File System',
 'ports:ldap':'Lightweight Directory Access Protocol','ports:ldaps':'Lightweight Directory Access Protocol over implicit TLS',
 'crypto:rsa':'Rivest–Shamir–Adleman','crypto:des':'Data Encryption Standard',
 'crypto:idea':'International Data Encryption Algorithm','crypto:3des':'Triple Data Encryption Standard',
 'crypto:pgp':'Pretty Good Privacy',
}
const references = {
 ports:['IANA service names and port numbers','https://www.iana.org/assignments/service-names-port-numbers/'],
 'ports:ldap':['RFC 4511 · LDAP protocol','https://www.rfc-editor.org/rfc/rfc4511.html'],
 iana:['RFC 6335','https://www.rfc-editor.org/rfc/rfc6335.html'],
 'private-ip':['RFC 1918','https://www.rfc-editor.org/rfc/rfc1918.html'],
 scap:['NIST SCAP resources','https://csrc.nist.gov/projects/security-content-automation-protocol'],
 nist:['NIST publications','https://csrc.nist.gov/publications'],
 eal:['Common Criteria portal','https://www.commoncriteriaportal.org/'],
}
const explanations = {
 'ports:ldap':'LDAP searches and manages directory entries such as users and groups. On TCP port 389, StartTLS is an optional request sent over the existing connection to begin the TLS handshake.',
 'ports:ldaps':'LDAPS uses implicit TLS on TCP port 636. The TLS handshake starts as soon as the client connects, before the first LDAP message.',
}
export const concepts = collections.flatMap(({id: group}) =>
  material[group].trim().split('\n').map(line => {
    const [key,name,definition,scenario,tip,jurisdiction] = line.split('|')
    const id = group + ':' + key
    return { id, group, name, definition, scenario, tip, jurisdiction, fullName: names[id] ?? name,
      explanation: explanations[id] ?? scenario,
      reference: group === 'cables' && key === 'cat8'
        ? ['IEEE 802.3bq • 30 m detail is supplemental','https://www.ieee802.org/3/bq/']
        : references[id] ?? references[group] ?? ['Supplied CISSP study notes'],
      historical: group === 'crypto' && ['des','3des','skipjack','idea'].includes(key) }
  }),
)
export const byId = new Map(concepts.map(concept => [concept.id, concept]))
export const scenarioPrompt = c => `Which concept fits this scenario? ${c.scenario}`
export function directions(c) {
  return ['forward','reverse','scenario', ...(c.jurisdiction ? ['jurisdiction','jurisdiction-reverse'] : []),
    ...(supplemental[c.id] ? ['boundary'] : []), ...(c.group === 'incident' ? ['sequence'] : [])]
}

export function shuffle(items, random = Math.random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i],result[j]] = [result[j],result[i]]
  }
  return result
}
export function makeQuestion(c, direction, pool, random = Math.random) {
  const choices = field => {
    const unique = new Map()
    const sameCollection = pool.filter(other => other.group === c.group)
    for (const option of shuffle(sameCollection, random)) {
      if (option.id !== c.id && option[field] && option[field] !== c[field] && !unique.has(option[field])) {
        unique.set(option[field], {text:option[field], id:option.id})
      }
    }
    return [...unique.values()].slice(0,3)
  }
  let prompt, correct, distractors
  switch (direction) {
    case 'forward':
      prompt = c.group === 'ports' ? `Which port is associated with ${c.name}?` :
        c.group === 'incident' ? `Where does ${c.name} fall in the study guide’s incident sequence?` :
        `Which answer best describes ${c.name}?`
      correct = c.definition
      distractors = choices('definition')
      break
    case 'jurisdiction':
      prompt = `Which jurisdiction enacted ${c.name}?`
      correct = c.jurisdiction
      distractors = choices('jurisdiction')
      break
    case 'jurisdiction-reverse':
      prompt = `Which of these privacy laws was enacted in ${c.jurisdiction}?`
      correct = c.name
      distractors = choices('name')
      break
    case 'boundary': {
      const [question,answer,alternatives] = supplemental[c.id]
      prompt = question
      correct = answer
      distractors = alternatives.map(text => ({text, explanation: `The correct value for this question is ${answer}. ${c.name} — ${c.definition}.`}))
      break
    }
    case 'sequence': {
      const stages = concepts.filter(item => item.group === 'incident')
      const index = stages.indexOf(c)
      prompt = index ? `Which stage follows ${stages[index - 1].name} in the study guide’s sequence?` :
        'Which stage immediately precedes Response in the study guide’s sequence?'
      correct = c.name
      distractors = choices('name')
      break
    }
    default:
      prompt = direction === 'scenario' ? scenarioPrompt(c) :
        c.group === 'ports' ? `Which service is associated with port ${c.definition}?` :
        `Which concept matches this description? ${c.definition}`
      correct = c.name
      distractors = choices('name')
  }
  return { id:c.id, direction, prompt, choices:shuffle([{text:correct,id:c.id,correct:true}, ...distractors],random) }
}
