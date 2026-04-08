import './App.css'
import Banners from './components/banners'
import Calender from './components/calender'

function App() {

  return (
    <>
  <div className='hanging'></div>
    <div className='calender-component-container'>
      <div className='calender-component-wrapper'>
        <Banners />
        <Calender />
      </div>
    </div></>
  )
}

export default App
