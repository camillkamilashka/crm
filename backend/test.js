const http = require('http');

const server = http.createServer((req, res) => {
    console.log('Запрос:', req.url);
    
    if (req.url === '/api/health' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ status: 'ok', time: new Date().toISOString() }));
        return;
    }
    
    if (req.url === '/api/auth/login' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            console.log('Тело запроса:', body);
            res.writeHead(200, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type'
            });
            res.end(JSON.stringify({
                access_token: 'test-token-123',
                user: { id: 1, login: 'admin', fullName: 'Администратор', role: 'admin' }
            }));
        });
        return;
    }
    
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(3000, () => {
    console.log('🚀 Сервер запущен на http://localhost:3000');
    console.log('📌 Проверьте: curl http://localhost:3000/api/health');
});
