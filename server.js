const http = require('http');
const url = require('url');

let students = [];

// Helper function for JSON response
function sendResponse(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

// Email validation
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    // GET all students
    if (method === 'GET' && path === '/students') {
        return sendResponse(res, 200, {
            success: true,
            data: students
        });
    }

    // GET student by ID
    if (method === 'GET' && path.startsWith('/students/')) {
        const id = path.split('/')[2];
        const student = students.find(s => s.id === id);

        if (!student) {
            return sendResponse(res, 404, {
                success: false,
                message: 'Student not found'
            });
        }

        return sendResponse(res, 200, {
            success: true,
            data: student
        });
    }

    // POST create student
    if (method === 'POST' && path === '/students') {
        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { name, email, course, year } = data;

                // Validation
                if (!name || !email || !course || !year) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'All fields are required'
                    });
                }

                if (!isValidEmail(email)) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'Invalid email format'
                    });
                }

                if (year < 1 || year > 4) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'Year must be between 1 and 4'
                    });
                }

                const newStudent = {
                    id: Date.now().toString(),
                    name,
                    email,
                    course,
                    year
                };

                students.push(newStudent);

                return sendResponse(res, 201, {
                    success: true,
                    data: newStudent
                });

            } catch (error) {
                return sendResponse(res, 400, {
                    success: false,
                    message: 'Invalid JSON'
                });
            }
        });

        return;
    }

    // PUT update student
    if (method === 'PUT' && path.startsWith('/students/')) {
        const id = path.split('/')[2];
        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { name, email, course, year } = data;

                const index = students.findIndex(s => s.id === id);

                if (index === -1) {
                    return sendResponse(res, 404, {
                        success: false,
                        message: 'Student not found'
                    });
                }

                // Validation
                if (!name || !email || !course || !year) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'All fields are required'
                    });
                }

                if (!isValidEmail(email)) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'Invalid email format'
                    });
                }

                if (year < 1 || year > 4) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'Year must be between 1 and 4'
                    });
                }

                students[index] = {
                    id,
                    name,
                    email,
                    course,
                    year
                };

                return sendResponse(res, 200, {
                    success: true,
                    data: students[index]
                });

            } catch (error) {
                return sendResponse(res, 400, {
                    success: false,
                    message: 'Invalid JSON'
                });
            }
        });

        return;
    }

    // DELETE student
    if (method === 'DELETE' && path.startsWith('/students/')) {
        const id = path.split('/')[2];

        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            return sendResponse(res, 404, {
                success: false,
                message: 'Student not found'
            });
        }

        students.splice(index, 1);

        return sendResponse(res, 200, {
            success: true,
            message: 'Student deleted successfully'
        });
    }

    // 404 route
    return sendResponse(res, 404, {
        success: false,
        message: 'Route not found'
    });
});

server.listen(3000, () => {
    console.log('Server running on port 3000');
});