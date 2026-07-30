---
sidebar_position: 1
title: WebSockets & Real-Time Features
---

# WebSockets & Real-Time Features

Build live, interactive applications that update instantly.

## What are WebSockets?

WebSockets provide **bidirectional communication** between client and server over a single TCP connection.

### HTTP vs WebSocket

| HTTP | WebSocket |
|------|-----------|
| One-way (request-response) | Two-way (duplex) |
| Stateless | Stateful |
| Higher overhead | Low overhead |
| Polling needed for updates | Push updates instantly |

## Socket.IO

The most popular WebSocket library:

```typescript
// server/socket.ts
import { Server } from 'socket.io';
import { createServer } from 'http';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Receive message from client
  socket.on('send-message', (data) => {
    console.log('Message:', data);
    
    // Broadcast to all connected clients
    io.emit('new-message', {
      message: data,
      sender: socket.id,
      timestamp: new Date()
    });
  });
  
  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected');
    io.emit('user-left', socket.id);
  });
});

httpServer.listen(3001);
```

Client-side:

```typescript
// app/hooks/useSocket.ts
import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL);
    
    newSocket.on('connect', () => {
      setConnected(true);
    });
    
    newSocket.on('disconnect', () => {
      setConnected(false);
    });
    
    setSocket(newSocket);
    
    return () => newSocket.disconnect();
  }, []);

  return { socket, connected };
}

// Usage in component
import { useSocket } from '@/app/hooks/useSocket';

export function Chat() {
  const { socket, connected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!socket) return;
    
    socket.on('new-message', (message) => {
      setMessages(prev => [...prev, message]);
    });
    
    return () => {
      socket.off('new-message');
    };
  }, [socket]);

  const sendMessage = () => {
    if (socket) {
      socket.emit('send-message', input);
      setInput('');
    }
  };

  return (
    <div>
      <p>Status: {connected ? 'Connected' : 'Disconnected'}</p>
      <div>
        {messages.map((msg, i) => (
          <p key={i}>{msg.message}</p>
        ))}
      </div>
      <input value={input} onChange={(e) => setInput(e.target.value)} />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
```

## Live Notifications

```typescript
// Real-time notification system
io.on('connection', (socket) => {
  // Join notification room
  socket.on('join-notifications', (userId) => {
    socket.join(`user-${userId}`);
  });
  
  // Send notification to specific user
  socket.on('notify', (userId, notification) => {
    io.to(`user-${userId}`).emit('notification', notification);
  });
});

// Client
socket.emit('join-notifications', userId);

socket.on('notification', (notification) => {
  console.log('New notification:', notification);
  showNotificationToast(notification);
});
```

## Rooms & Namespaces

```typescript
// Rooms - group connections
socket.on('join-room', (roomId) => {
  socket.join(roomId);
  // Notify room that user joined
  io.to(roomId).emit('user-joined', socket.id);
});

// Send to specific room
io.to('room-123').emit('message', data);

// Namespaces - separate connection channels
const chatNamespace = io.of('/chat');
chatNamespace.on('connection', (socket) => {
  socket.on('message', (data) => {
    chatNamespace.emit('message', data);
  });
});

// Client
const chatSocket = io('/chat');
chatSocket.emit('message', 'Hello!');
```

## Best Practices

1. **Authenticate connections** - Verify user identity
2. **Validate data** - Sanitize incoming messages
3. **Use rooms** - Organize connections by feature
4. **Handle reconnection** - Reconnect dropped connections
5. **Scale properly** - Use Redis adapter for multiple servers

## Production Deployment

```typescript
// With Redis adapter for scaling
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient();
const subClient = pubClient.duplicate();

await Promise.all([pubClient.connect(), subClient.connect()]);

io.adapter(createAdapter(pubClient, subClient));
```

## Key Takeaways

✅ WebSockets enable real-time bidirectional communication  
✅ Socket.IO handles fallbacks and connection issues  
✅ Use rooms to organize connections  
✅ Always authenticate and validate  

## Next Steps

Learn [API Design](../api-design/rest) for building scalable APIs.
