import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { preventNumberInputWheel } from './utils/numberInputWheel'

// Lăn chuột không được đổi giá trị ô số đang nhập (vd giá 100000 → 99975 khi cuộn trang)
preventNumberInputWheel()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
