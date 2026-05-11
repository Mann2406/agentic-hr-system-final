// 'use client'

// interface ChatMessageProps {
//   message: {
//     role: 'user' | 'assistant' | 'error'
//     content: string
//   }
// }

// export default function ChatMessage({ message }: ChatMessageProps) {
//   const isUser = message.role === 'user'
//   const isError = message.role === 'error'

//   return (
//     <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
//       <div
//         className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
//           isError
//             ? 'bg-destructive text-destructive-foreground'
//             : isUser
//               ? 'bg-primary text-primary-foreground'
//               : 'bg-muted text-muted-foreground'
//         }`}
//       >
//         <p className="text-sm whitespace-pre-wrap">{message.content}</p>
//       </div>
//     </div>
//   )
// }





'use client'

// Replace: components/candidate/ChatMessage.tsx

import { AlertCircle, Bot, User } from 'lucide-react'

interface ChatMessageProps {
  message: {
    role: 'user' | 'assistant' | 'error'
    content: string
  }
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser      = message.role === 'user'
  const isError     = message.role === 'error'
  const isAssistant = message.role === 'assistant'

  if (isUser) {
    return (
      <div className="flex justify-end gap-2.5 animate-slide-left">
        <div
          className="max-w-[75%] px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed"
          style={{
            background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
            color: 'white',
            boxShadow: '0 4px 16px -4px oklch(0.62 0.19 264 / 0.4)',
          }}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: 'oklch(0.25 0.025 264)', border: '1px solid oklch(0.32 0.03 264)' }}
        >
          <User className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex justify-start gap-2.5 animate-slide-left">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: 'oklch(0.20 0.03 27)', border: '1px solid oklch(0.35 0.08 27)' }}
        >
          <AlertCircle className="w-3.5 h-3.5 text-destructive" />
        </div>
        <div
          className="max-w-[75%] px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed"
          style={{
            background: 'oklch(0.18 0.03 27)',
            border: '1px solid oklch(0.35 0.10 27 / 0.4)',
            color: 'oklch(0.80 0.14 27)',
          }}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    )
  }

  // Assistant
  return (
    <div className="flex justify-start gap-2.5 animate-slide-left">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 gradient-primary"
        style={{ boxShadow: '0 0 10px oklch(0.62 0.19 264 / 0.3)' }}
      >
        <Bot className="w-3.5 h-3.5 text-white" />
      </div>
      <div
        className="max-w-[75%] px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed"
        style={{
          background: 'oklch(0.19 0.018 258)',
          border: '1px solid oklch(0.26 0.018 258)',
          color: 'oklch(0.88 0.008 250)',
        }}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  )
}