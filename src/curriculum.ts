export type Question = {
  question: string
  options: string[]
  answer: number
  explanation: string
  practice: string
}

export type Topic = {
  title: string
  lesson: string
  summary: string
  concepts: string[]
  questions: Question[]
}

export const curriculum: Topic[] = [
  {
    title: 'Network Fundamentals', lesson: 'Networking basics',
    summary: 'Learn how devices communicate across local and remote networks.',
    concepts: [
      'A switch forwards Ethernet frames within a local network. A router forwards IP packets between networks using its routing table.',
      'A host uses its default gateway to send traffic to a destination outside its local subnet.',
      'The OSI model separates functions into layers: Ethernet operates at the data-link layer and IP routing at the network layer.',
    ],
    questions: [
      { question: 'Which device forwards packets between different networks?', options: ['Switch', 'Router', 'Access point', 'Hub'], answer: 1, explanation: 'A router uses IP addresses and a routing table to forward packets between networks. Switches and access points connect devices within a network; a hub repeats signals.', practice: 'Use a default gateway on each host to reach remote networks.' },
      { question: 'What is the primary purpose of an IP address?', options: ['Identify a device on a network', 'Encrypt network traffic', 'Replace a MAC address', 'Increase link speed'], answer: 0, explanation: 'An IP address identifies a network interface logically. It does not encrypt traffic, replace the data-link MAC address, or change bandwidth.', practice: 'Document addressing and avoid assigning duplicate addresses.' },
      { question: 'Which OSI layer is responsible for routing?', options: ['Physical', 'Data link', 'Network', 'Transport'], answer: 2, explanation: 'The network layer (Layer 3) handles logical addressing and routing. Layers 1 and 2 handle local transmission; Layer 4 handles end-to-end transport.', practice: 'Troubleshoot from the physical layer upward to isolate issues.' },
    ],
  },
  {
    title: 'IPv4 Addressing', lesson: 'IPv4 and subnet masks',
    summary: 'Identify network and host portions of an IPv4 address.',
    concepts: [
      'An IPv4 address has 32 bits. A prefix length indicates how many leading bits represent the network portion.',
      'A /24 has 256 total addresses; on a conventional subnet, two are reserved for the network and broadcast addresses.',
      'RFC 1918 private ranges include 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. They are not globally routable on the public Internet.',
    ],
    questions: [
      { question: 'How many usable host addresses are in a conventional /24 subnet?', options: ['254', '256', '128', '62'], answer: 0, explanation: 'A /24 contains 256 total addresses; the network and broadcast addresses leave 254 usable hosts. The other numbers do not account for the /24 host bits and reservations.', practice: 'Check the prefix and subnet boundary before assigning addresses.' },
      { question: 'Which address belongs to an RFC 1918 private range?', options: ['8.8.8.8', '172.20.1.1', '172.32.0.1', '192.0.2.1'], answer: 1, explanation: '172.20.1.1 is within 172.16.0.0/12. The other choices are outside the three RFC 1918 private ranges.', practice: 'Use a documented private-address plan and avoid overlapping subnets.' },
    ],
  },
  {
    title: 'IPv6', lesson: 'IPv6 essentials',
    summary: 'Explore IPv6 notation and common address types.',
    concepts: [
      'IPv6 addresses are 128 bits long and are normally written as eight hexadecimal groups. Consecutive all-zero groups may be abbreviated once with ::.',
      'Link-local addresses use fe80::/10 and are used on the local link; routers do not forward them to other links.',
      'IPv6 uses multicast and neighbor discovery instead of IPv4-style broadcast and ARP.',
    ],
    questions: [
      { question: 'How long is an IPv6 address?', options: ['32 bits', '48 bits', '64 bits', '128 bits'], answer: 3, explanation: 'IPv6 addresses have 128 bits. The other lengths describe IPv4 addresses, MAC addresses, or half of an IPv6 address.', practice: 'Use consistent shorthand and document the prefix length.' },
      { question: 'Which prefix identifies IPv6 link-local addresses?', options: ['fe80::/10', 'ff00::/8', '2000::/3', '0.0.0.0/0'], answer: 0, explanation: 'fe80::/10 is link-local; ff00::/8 is multicast, 2000::/3 is global unicast, and 0.0.0.0/0 is IPv4 notation.', practice: 'Remember that a link-local address is scoped to its local link.' },
    ],
  },
  {
    title: 'Ethernet', lesson: 'Frames and MAC addresses',
    summary: 'Understand how Ethernet devices deliver frames on a LAN.',
    concepts: [
      'Ethernet frames carry source and destination MAC addresses and an FCS for error detection.',
      'A unicast frame addresses one destination; a broadcast frame uses ff:ff:ff:ff:ff:ff and is delivered throughout its broadcast domain.',
      'Speed and duplex settings should be compatible at both ends of a link. Duplex mismatches can cause poor performance.',
    ],
    questions: [
      { question: 'What does the Ethernet frame check sequence help detect?', options: ['Transmission errors', 'The IP route', 'The DNS server', 'VLAN membership'], answer: 0, explanation: 'The FCS detects frame corruption. Routing, name resolution and VLAN membership are separate functions.', practice: 'Investigate interface error counters when diagnosing an unreliable link.' },
      { question: 'Which Ethernet destination is a broadcast address?', options: ['00:00:00:00:00:00', 'ff:ff:ff:ff:ff:ff', '192.168.1.255', '::1'], answer: 1, explanation: 'All-ones MAC address ff:ff:ff:ff:ff:ff is the Ethernet broadcast. The other choices are not Ethernet broadcast MAC addresses.', practice: 'Limit unnecessary broadcasts through appropriate network segmentation.' },
    ],
  },
  {
    title: 'Switching', lesson: 'How switches learn',
    summary: 'Follow a frame through a switch and its MAC address table.',
    concepts: [
      'A switch learns source MAC addresses and associates them with ingress ports and VLANs.',
      'A known unicast destination is forwarded to its learned port. Unknown unicast and broadcast frames are flooded within the VLAN.',
      'MAC address entries age out when they are not refreshed; the table can be inspected with show mac address-table.',
    ],
    questions: [
      { question: 'Which address does a switch learn from an incoming frame?', options: ['Source MAC', 'Destination IP', 'Default gateway', 'Source TCP port'], answer: 0, explanation: 'The source MAC and ingress port populate the MAC table. IP routing, gateways and TCP ports do not drive basic Layer 2 MAC learning.', practice: 'Use the MAC address table to locate a device on a switch.' },
      { question: 'What happens to an unknown unicast frame?', options: ['It is routed automatically', 'It is flooded within the VLAN', 'It is converted to IPv6', 'It is always discarded'], answer: 1, explanation: 'A switch normally floods unknown unicast within the VLAN, excluding the ingress port. It does not automatically route or convert the frame.', practice: 'Check VLAN and MAC table state when troubleshooting unexpected flooding.' },
    ],
  },
  {
    title: 'VLANs', lesson: 'Separate broadcast domains',
    summary: 'Use VLANs to segment switched networks.',
    concepts: [
      'A VLAN creates a logical Layer 2 broadcast domain. Access ports normally carry traffic for one VLAN.',
      'Devices in different VLANs need Layer 3 routing to communicate, even when connected to the same switch.',
      'On Cisco switches, show vlan brief is useful for checking VLANs and access-port assignments.',
    ],
    questions: [
      { question: 'What does a VLAN create?', options: ['A logical Layer 2 broadcast domain', 'A public IP address', 'A routing protocol', 'An encrypted tunnel'], answer: 0, explanation: 'A VLAN segments a switched network into a broadcast domain. It does not itself assign public IPs, route packets or encrypt traffic.', practice: 'Document VLAN IDs and assign access ports deliberately.' },
      { question: 'What is normally needed for devices in different VLANs to communicate?', options: ['A hub', 'Layer 3 routing', 'A longer cable', 'MAC address aging'], answer: 1, explanation: 'A router or Layer 3 switch routes between IP subnets associated with VLANs. Hubs, cables and MAC aging do not perform inter-VLAN routing.', practice: 'Verify both VLAN membership and gateway configuration.' },
    ],
  },
  {
    title: 'Trunking', lesson: 'Carry multiple VLANs',
    summary: 'Understand 802.1Q tags and switch trunks.',
    concepts: [
      'An 802.1Q trunk can carry frames for multiple VLANs over one link using VLAN tags.',
      'On a standard 802.1Q trunk, traffic in the native VLAN is normally sent untagged; both ends should agree on native VLAN settings.',
      'Allowed VLAN lists control which VLANs may traverse a trunk. Verify trunks and allowed VLANs before troubleshooting higher layers.',
    ],
    questions: [
      { question: 'What is the purpose of an 802.1Q trunk?', options: ['Carry multiple VLANs over one link', 'Assign IP addresses', 'Encrypt Ethernet frames', 'Block all broadcasts'], answer: 0, explanation: '802.1Q identifies VLAN traffic on a trunk; it is not DHCP, encryption or a blanket broadcast filter.', practice: 'Allow only VLANs required on each trunk.' },
      { question: 'Which VLAN is normally untagged on an 802.1Q trunk?', options: ['The native VLAN', 'Every VLAN', 'Only VLAN 4095', 'No VLAN can be untagged'], answer: 0, explanation: 'The native VLAN is normally untagged. Other VLANs are tagged, and VLAN 4095 is reserved.', practice: 'Match native VLAN settings at both ends to avoid mismatches.' },
    ],
  },
  {
    title: 'STP', lesson: 'Prevent switching loops',
    summary: 'Learn why redundant Layer 2 links need spanning tree.',
    concepts: [
      'Spanning Tree Protocol (STP) prevents Layer 2 loops by selecting a loop-free topology while retaining redundant paths.',
      'Switches elect a root bridge using bridge IDs. The lowest bridge ID wins; priority is considered before the MAC address.',
      'PortFast is intended for appropriate edge ports. BPDU Guard can protect edge ports by disabling a port if a BPDU is received.',
    ],
    questions: [
      { question: 'What is the primary purpose of STP?', options: ['Prevent Layer 2 loops', 'Assign IP addresses', 'Encrypt traffic', 'Resolve DNS names'], answer: 0, explanation: 'STP prevents loops in a redundant switched topology. DHCP, encryption and DNS serve different purposes.', practice: 'Plan the root bridge rather than relying on an accidental election.' },
      { question: 'Which bridge wins the STP root election?', options: ['The highest IP address', 'The lowest bridge ID', 'The fastest port', 'The newest switch'], answer: 1, explanation: 'STP selects the lowest bridge ID. IP addresses, port speed alone and device age do not determine the root.', practice: 'Set bridge priorities deliberately for predictable topology.' },
    ],
  },
  {
    title: 'Inter-VLAN Routing', lesson: 'Connect VLANs with Layer 3',
    summary: 'Route between VLANs using a router or multilayer switch.',
    concepts: [
      'Each routed VLAN generally has its own IP subnet and a gateway address on a router subinterface or switch virtual interface (SVI).',
      'Router-on-a-stick uses 802.1Q subinterfaces on a router connected to a switch trunk.',
      'A multilayer switch can route between SVIs when Layer 3 routing is enabled and the relevant interfaces are operational.',
    ],
    questions: [
      { question: 'What is router-on-a-stick?', options: ['One router link with VLAN-tagged subinterfaces', 'A wireless access point', 'A switch with no VLANs', 'A DNS relay'], answer: 0, explanation: 'Router-on-a-stick uses a trunk and router subinterfaces to route VLAN traffic. The other options describe unrelated functions.', practice: 'Verify VLAN tags, trunk membership and host gateways together.' },
      { question: 'What is an SVI?', options: ['A switch virtual interface', 'A subnet validation interval', 'A physical serial cable', 'A security virus indicator'], answer: 0, explanation: 'An SVI is a logical interface associated with a VLAN and can act as a gateway on a Layer 3 switch. The other choices are not SVIs.', practice: 'Check both SVI status and the VLAN when a gateway is unreachable.' },
    ],
  },
  {
    title: 'OSPF', lesson: 'OSPF fundamentals',
    summary: 'Discover neighbors and routes with single-area OSPF.',
    concepts: [
      'OSPF is a link-state routing protocol. Routers exchange link-state information and compute routes using shortest-path calculations.',
      'OSPF selects routes using cost. Neighbors must agree on relevant parameters, including area and hello/dead timers, to form an adjacency.',
      'The router ID identifies an OSPF router; show ip ospf neighbor helps inspect IPv4 OSPF neighbor state.',
    ],
    questions: [
      { question: 'Which metric does OSPF use to select a route?', options: ['Cost', 'Hop count only', 'MAC address', 'VLAN number'], answer: 0, explanation: 'OSPF uses cost. Hop count alone is associated with other routing approaches; MAC addresses and VLAN numbers are not OSPF route metrics.', practice: 'Verify interface cost when a path is not selected as expected.' },
      { question: 'Which command displays IPv4 OSPF neighbor information?', options: ['show ip ospf neighbor', 'show vlan brief', 'show mac address-table', 'show clock'], answer: 0, explanation: 'show ip ospf neighbor displays OSPF neighbors. The other commands display VLANs, MAC entries or the clock.', practice: 'Check neighbor state before investigating OSPF route propagation.' },
    ],
  },
  {
    title: 'Wireless', lesson: 'Wireless network basics',
    summary: 'Understand access points, SSIDs and secure wireless access.',
    concepts: [
      'An access point connects wireless clients to a wired network. An SSID is the network name presented to clients.',
      'Wireless networks share radio spectrum; channel selection and interference affect performance.',
      'WPA2 and WPA3 provide wireless security mechanisms. Choose a supported secure configuration rather than open or obsolete security.',
    ],
    questions: [
      { question: 'What does an SSID identify?', options: ['A wireless network name', 'An Ethernet cable type', 'A subnet mask', 'An OSPF area'], answer: 0, explanation: 'An SSID identifies a wireless network. The other answers are unrelated networking parameters.', practice: 'Document SSIDs, authentication methods and their associated VLANs.' },
      { question: 'What device commonly connects wireless clients to a wired LAN?', options: ['Access point', 'Patch panel', 'Console cable', 'Firewall rule'], answer: 0, explanation: 'An access point bridges wireless clients to the network. A patch panel, cable and firewall rule do not provide the wireless access point function.', practice: 'Survey coverage and interference before placing access points.' },
    ],
  },
  {
    title: 'Security', lesson: 'Secure network access',
    summary: 'Apply foundational security principles to network devices.',
    concepts: [
      'Defense in depth combines multiple controls instead of relying on one safeguard.',
      'SSH encrypts remote administrative sessions; Telnet sends session data without encryption.',
      'Least privilege limits users and services to the access they need. Disable unused services and maintain secure credentials.',
    ],
    questions: [
      { question: 'Which protocol is preferred for encrypted CLI administration?', options: ['SSH', 'Telnet', 'HTTP', 'TFTP'], answer: 0, explanation: 'SSH encrypts remote CLI sessions. Telnet, HTTP and TFTP do not provide equivalent encrypted CLI access.', practice: 'Restrict administrative access to trusted management networks.' },
      { question: 'What does least privilege mean?', options: ['Grant only necessary permissions', 'Give all users admin access', 'Disable all logging', 'Use the same password everywhere'], answer: 0, explanation: 'Least privilege grants only access needed for a role. Broad admin access, disabled logging and reused passwords undermine security.', practice: 'Review access rights regularly and remove unused accounts.' },
    ],
  },
  {
    title: 'ACLs', lesson: 'Filter traffic with ACLs',
    summary: 'Evaluate packets against ordered access-control entries.',
    concepts: [
      'An access control list evaluates entries in order; the first matching entry determines whether traffic is permitted or denied.',
      'A standard IPv4 ACL matches the source address. An extended ACL can also match destination, protocol and transport ports.',
      'An implicit deny applies when no entry matches. Applying an ACL in the wrong direction or location can disrupt legitimate traffic.',
    ],
    questions: [
      { question: 'What happens if no ACL entry matches a packet?', options: ['It is denied by the implicit deny', 'It is always permitted', 'It is encrypted', 'It becomes a broadcast'], answer: 0, explanation: 'An implicit deny applies at the end of the ACL. It does not silently permit, encrypt or transform unmatched packets.', practice: 'Account for required traffic before applying an ACL.' },
      { question: 'What can an extended IPv4 ACL match?', options: ['Source and destination addresses and protocol', 'Only the source MAC address', 'Only switch port speed', 'Only a DNS hostname'], answer: 0, explanation: 'Extended ACLs can match source, destination, protocol and relevant ports. The other options do not describe an extended IP ACL.', practice: 'Order more specific ACL entries before broader matches.' },
    ],
  },
  {
    title: 'NAT', lesson: 'Translate IPv4 addresses',
    summary: 'Understand address translation and port address translation.',
    concepts: [
      'Network Address Translation (NAT) changes address information as packets traverse a configured device.',
      'Port Address Translation (PAT) allows multiple inside hosts to share a public IPv4 address by distinguishing flows with transport identifiers.',
      'NAT helps conserve public IPv4 addresses but is not a replacement for a firewall or access-control policy.',
    ],
    questions: [
      { question: 'What does PAT allow?', options: ['Multiple hosts to share a public IPv4 address', 'IPv6 to eliminate all routing', 'Switches to create VLANs automatically', 'DNS to encrypt passwords'], answer: 0, explanation: 'PAT distinguishes flows so multiple inside hosts can share an external IPv4 address. It does not perform the other listed functions.', practice: 'Check NAT translations and ACLs when troubleshooting Internet access.' },
      { question: 'Is NAT alone a complete security policy?', options: ['No', 'Yes, it replaces all firewalls', 'Yes, it encrypts all traffic', 'Only when DHCP is disabled'], answer: 0, explanation: 'NAT is address translation, not a complete security control. It does not replace firewall policy or encrypt traffic.', practice: 'Use explicit firewall rules and monitoring alongside NAT.' },
    ],
  },
  {
    title: 'Automation', lesson: 'APIs and structured data',
    summary: 'Recognize common network automation building blocks.',
    concepts: [
      'APIs allow software to interact with network systems. REST-style APIs commonly use HTTP methods such as GET and POST.',
      'JSON is a structured data format using objects, arrays, strings, numbers, booleans and null.',
      'Automation should be tested and changes reviewed; credentials should be stored securely rather than embedded in scripts.',
    ],
    questions: [
      { question: 'Which HTTP method typically retrieves a resource?', options: ['GET', 'POST', 'DELETE', 'PATCH'], answer: 0, explanation: 'GET is commonly used to retrieve a resource. POST creates or processes data, DELETE removes a resource, and PATCH modifies one.', practice: 'Check API documentation for the endpoint and authentication requirements.' },
      { question: 'What is JSON?', options: ['A structured data format', 'A routing protocol', 'A physical cable', 'A wireless encryption standard'], answer: 0, explanation: 'JSON represents structured data. It is not a routing protocol, cable or wireless security standard.', practice: 'Validate structured input and protect API credentials.' },
    ],
  },
]
