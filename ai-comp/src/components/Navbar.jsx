import React from 'react'
import { IoSunny } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import { IoSettingsSharp } from "react-icons/io5";



const Navbar = () => {
  return (
    <>
    <div className =" nav flex items-center justify-between px-[100px] h-[90px] border-b-[1px] border-gray-700">

      <div className="logo">
        <h1 className="text-3xl font-bold sp-text">CompUI</h1>
        </div>
        <div className="icons flex items-center gap-[15px]">
{/*          
          <div className="icon text-[white]"><FaUser /></div>
          <div className="icon text-[white]"><IoSettingsSharp /></div> */}

    </div>
      </div>
    </>
  )
}

export default Navbar