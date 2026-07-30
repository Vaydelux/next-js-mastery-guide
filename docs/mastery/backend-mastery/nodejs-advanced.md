---
sidebar_position: 1
title: Node.js Advanced Patterns
description: Production-grade Node.js patterns and architectures
---

# Node.js Advanced Patterns

Master advanced Node.js concepts for enterprise applications.

## Event Emitters - Publish/Subscribe Pattern

Node's core pub/sub system:

```javascript
// app/events/EventEmitter.js
const EventEmitter = require('events');

class UserEvents extends EventEmitter {
  createUser(userData) {
    // Validate and create user
    const user = { id: Date.now(), ...userData };
    
    // Emit event for subscribers
    this.emit('user:created', user);
    return user;
  }
  
  deleteUser(userId) {
    this.emit('user:deleted', { userId });
  }
}

const userEvents = new UserEvents();

// Subscribers
userEvents.on('user:created', (user) => {
  console.log(`Sending welcome email to ${user.email}`);
  // sendWelcomeEmail(user);
});

userEvents.on('user:created', (user) => {
  console.log(`Adding user to analytics: ${user.id}`);
  // trackUser(user);
});

userEvents.on('user:deleted', ({ userId }) => {
  console.log(`Cleaning up user data for ${userId}`);
  // cleanupUserData(userId);
});

// Usage
userEvents.createUser({ email: 'alice@example.com', name: 'Alice' });
```

## Stream Processing - Handle Large Data

Streams are memory-efficient for large data:

```javascript
// Processing large file without loading it all into memory
const fs = require('fs');
const { Transform } = require('stream');

// Create transform stream
const csvToJson = new Transform({
  objectMode: true,
  transform(chunk, encoding, callback) {
    try {
      const [id, name, email] = chunk.toString().split(',');
      callback(null, { id, name, email });
    } catch (err) {
      callback(err);
    }
  }
});

// Pipe: read → transform → write
fs.createReadStream('users.csv')
  .pipe(csvToJson)
  .pipe(fs.createWriteStream('users.json'))
  .on('finish', () => {
    console.log('Conversion complete');
  });

// Process HTTP upload stream
const http = require('http');
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/upload') {
    // Stream data directly to file without buffering
    const file = fs.createWriteStream('upload.bin');
    req.pipe(file);
    
    file.on('finish', () => {
      res.writeHead(200);
      res.end('Upload complete');
    });
    
    file.on('error', (err) => {
      res.writeHead(500);
      res.end('Upload failed');
    });
  }
});

server.listen(3000);
```

## Worker Threads - CPU-Intensive Tasks

Offload heavy computation:

```javascript
// main.js
const { Worker } = require('worker_threads');
const path = require('path');

async function calculatePrime(num) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, 'prime-worker.js'));
    
    worker.on('message', (result) => {
      resolve(result);
      worker.terminate();
    });
    
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker stopped with code ${code}`));
    });
    
    // Send data to worker
    worker.postMessage(num);
  });
}

// Usage in Express
app.get('/api/prime/:num', async (req, res) => {
  try {
    const result = await calculatePrime(parseInt(req.params.num));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// prime-worker.js
const { parentPort } = require('worker_threads');

function isPrime(num) {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
}

// Receive data from main thread
parentPort.on('message', (num) => {
  const result = isPrime(num);
  parentPort.postMessage(result);
});
```

## Child Processes - Execute External Programs

Run system commands:

```javascript
const { spawn, exec, execFile } = require('child_process');

// 1. exec - small output, easy string manipulation
exec('ls -la', (error, stdout, stderr) => {
  if (error) console.error(`Error: ${error.message}`);
  console.log(stdout);
});

// 2. execFile - more secure, no shell
execFile('node', ['--version'], (error, stdout) => {
  if (error) throw error;
  console.log(stdout);
});

// 3. spawn - streaming, large output
const ls = spawn('ls', ['-lh', '/usr']);

ls.stdout.on('data', (data) => {
  console.log(`stdout: ${data}`);
});

ls.stderr.on('data', (data) => {
  console.error(`stderr: ${data}`);
});

ls.on('close', (code) => {
  console.log(`Process exited with code ${code}`);
});

// Example: Process large image with ImageMagick
const processImage = (inputPath, outputPath) => {
  return new Promise((resolve, reject) => {
    const convert = spawn('convert', [
      inputPath,
      '-resize', '300x300',
      '-quality', '80',
      outputPath
    ]);
    
    convert.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`convert failed with code ${code}`));
    });
  });
};
```

## Memory Management and Profiling

Optimize memory usage:

```javascript
// 1. Detect memory leaks
const used = process.memoryUsage();
console.log({
  rss: Math.round(used.rss / 1024 / 1024) + ' MB',  // Resident set size
  heapTotal: Math.round(used.heapTotal / 1024 / 1024) + ' MB',
  heapUsed: Math.round(used.heapUsed / 1024 / 1024) + ' MB',
  external: Math.round(used.external / 1024 / 1024) + ' MB'
});

// 2. Use weak references to allow garbage collection
const WeakMap = require('weakmap');
const cache = new WeakMap();

function cacheUser(user) {
  cache.set(user, { cached: true });
  // When user object is deleted, cache entry is auto-deleted
}

// 3. Profile with snapshots
const v8 = require('v8');
const fs = require('fs');

const snapshot = v8.writeHeapSnapshot();
console.log(`Heap snapshot written to ${snapshot}`);

// 4. Monitor with intervals
setInterval(() => {
  const mem = process.memoryUsage();
  if (mem.heapUsed / mem.heapTotal > 0.9) {
    console.warn('Heap usage over 90%!');
    // Take action: force GC, log warning, etc.
  }
}, 5000);
```

## Clustering for Multi-Core Performance

Utilize all CPU cores:

```javascript
const cluster = require('cluster');
const os = require('os');
const http = require('http');

if (cluster.isMaster) {
  const numWorkers = os.cpus().length;
  console.log(`Master process ${process.pid} starting ${numWorkers} workers`);
  
  // Fork workers
  for (let i = 0; i < numWorkers; i++) {
    cluster.fork();
  }
  
  // Handle worker exit
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died`);
    // Restart dead worker
    cluster.fork();
  });
} else {
  // Worker process
  const server = http.createServer((req, res) => {
    res.writeHead(200);
    res.end(`Hello from worker ${process.pid}`);
  });
  
  server.listen(3000, () => {
    console.log(`Worker ${process.pid} listening on port 3000`);
  });
}
```

## Key Takeaways

✅ Event emitters enable pub/sub patterns  
✅ Streams process large data efficiently  
✅ Worker threads handle CPU-intensive tasks  
✅ Child processes execute external programs  
✅ Memory profiling prevents leaks  
✅ Clustering utilizes multi-core systems  

