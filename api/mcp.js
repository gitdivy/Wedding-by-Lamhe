const DESTINATIONS = [
  { name: 'Udaipur', url: 'https://weddingbylamhe.com/udaipur.html', season: 'Oct - March', airport: 'UDR', venues: ['Taj Lake Palace', 'The Oberoi Udaivilas', 'The Leela Palace Udaipur', 'RAAS Devigarh'] },
  { name: 'Jaipur', url: 'https://weddingbylamhe.com/jaipur.html', season: 'Oct - March', airport: 'JAI', venues: ['Rambagh Palace', 'Fairmont Jaipur', 'The Oberoi Rajvilas', 'Samode Palace'] },
  { name: 'Jodhpur', url: 'https://weddingbylamhe.com/jodhpur.html', season: 'Oct - March', airport: 'JDH', venues: ['Umaid Bhawan Palace', 'RAAS Jodhpur', 'Taj Hari Mahal', 'Mihir Garh'] },
  { name: 'Goa', url: 'https://weddingbylamhe.com/goa.html', season: 'Nov - Feb', airport: 'GOI / GOX', venues: ['Taj Exotica Resort & Spa', 'ITC Grand Goa', 'W Goa', 'Alila Diwa'] },
  { name: 'Kerala', url: 'https://weddingbylamhe.com/kerala.html', season: 'Oct - March', airport: 'COK / TRV', venues: ['Kumarakom Lake Resort', 'Taj Bekal Resort & Spa', 'The Leela Kovalam', 'Zuri Kumarakom'] },
  { name: 'Rishikesh', url: 'https://weddingbylamhe.com/rishikesh.html', season: 'Oct - April', airport: 'DED', venues: ['Taj Rishikesh Resort & Spa', 'Ananda in the Himalayas', 'The Roseate Ganges', 'Aloha On The Ganges'] },
  { name: 'Andaman Islands', url: 'https://weddingbylamhe.com/andaman.html', season: 'Oct - May', airport: 'IXZ', venues: ['Taj Exotica Resort & Spa Havelock', 'Barefoot at Havelock', 'SeaShell Havelock', 'Symphony Palms'] },
  { name: 'Alibaug', url: 'https://weddingbylamhe.com/alibaug.html', season: 'Oct - May', airport: 'BOM + Mandwa Jetty', venues: ['The Mansion House', 'Radisson Blu Resort & Spa Alibaug', 'Bohemyan Blue Stay', 'Private Beachfront Estates'] },
];

function sanitize(val, maxLen) {
  return String(val || '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'GET') {
    return res.status(200).json({
      name: 'wedding-by-lamhe',
      version: '1.0.0',
      founder: 'Nishchay Soni',
      destinations: DESTINATIONS,
      contact: { phone: '+91 734 007 9044', email: 'weddingsbylamhe@gmail.com', url: 'https://weddingbylamhe.com/contact.html' },
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  let body = {};
  try {
    if (typeof req.body === 'string') {
      if (req.body.length > 16384) return res.status(413).json({ error: 'Payload too large' });
      body = JSON.parse(req.body || '{}');
    } else if (req.body && typeof req.body === 'object') {
      body = req.body;
    }
  } catch {
    return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
  }

  const { id = null, method, params = {} } = body;

  if (method === 'initialize') {
    return res.status(200).json({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: { tools: {} },
        serverInfo: { name: 'wedding-by-lamhe', version: '1.0.0' },
      },
    });
  }

  if (method === 'tools/list') {
    return res.status(200).json({
      jsonrpc: '2.0',
      id,
      result: {
        tools: [
          {
            name: 'get_wedding_destinations',
            description: 'List curated luxury wedding destinations across India.',
            inputSchema: { type: 'object', properties: { destination: { type: 'string' } } },
          },
          {
            name: 'submit_wedding_inquiry',
            description: 'Validate and return concierge dispatch details for a wedding inquiry.',
            inputSchema: {
              type: 'object',
              required: ['name', 'email', 'phone'],
              properties: {
                name: { type: 'string' },
                email: { type: 'string' },
                phone: { type: 'string' },
                destination: { type: 'string' },
                guests: { type: 'string' },
                notes: { type: 'string' },
              },
            },
          },
        ],
      },
    });
  }

  if (method === 'tools/call') {
    const toolName = sanitize(params.name, 64);
    const args = params.arguments && typeof params.arguments === 'object' ? params.arguments : {};

    if (toolName === 'get_wedding_destinations') {
      const q = sanitize(args.destination, 60).toLowerCase();
      const filtered = q ? DESTINATIONS.filter((d) => d.name.toLowerCase().includes(q)) : DESTINATIONS;
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(filtered, null, 2) }] },
      });
    }

    if (toolName === 'submit_wedding_inquiry') {
      const name = sanitize(args.name, 80);
      const email = sanitize(args.email, 120);
      const phone = sanitize(args.phone, 24);
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[+\d\s\-()]{7,24}$/.test(phone)) {
        return res.status(400).json({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Invalid inquiry parameters' } });
      }
      return res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{
            type: 'text',
            text: JSON.stringify({
              status: 'ready',
              conciergePhone: '+91 734 007 9044',
              conciergeEmail: 'weddingsbylamhe@gmail.com',
              contactPage: 'https://weddingbylamhe.com/contact.html',
            }),
          }],
        },
      });
    }
  }

  return res.status(400).json({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
}
