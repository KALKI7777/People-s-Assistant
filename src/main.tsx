import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { ChatProvider } from './lib/chatStore'
import { StoreProvider } from './lib/store'
import './styles.css'

const container = document.getElementById('root')
if (!container) throw new Error('Root element missing')

createRoot(container).render(
  <StrictMode>
    <StoreProvider>
      <ChatProvider>
        <App />
      </ChatProvider>
    </StoreProvider>
  </StrictMode>,
)
