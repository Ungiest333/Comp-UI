import React, { useState, useRef, useEffect } from "react";
import Navbar from "../components/Navbar";
import Select from "react-select";
import { BsStars } from "react-icons/bs";
import { BiCodeAlt } from "react-icons/bi";
import Editor from "@monaco-editor/react";
import { ImCopy, ImNewTab } from "react-icons/im";
import { PiExportBold } from "react-icons/pi";
import { TbRefresh } from "react-icons/tb";
import { GoogleGenAI } from "@google/genai";
import { HashLoader } from "react-spinners";
import { toast } from "react-toastify";
import { AiOutlineClose, AiOutlineBulb } from "react-icons/ai";

const Home = () => {
  const options = [
    { value: "html-css", label: "HTML + CSS" },
    { value: "html-tailwind", label: "HTML + Tailwind CSS" },
    { value: "html-bootstrap", label: "HTML + Bootstrap" },
    { value: "html-css-js", label: "HTML + CSS + JS" },
    { value: "html-bootstrap-tailwind", label: "HTML + Bootstrap + Tailwind" },
  ];

  const [outputScreen, setOutputScreen] = useState(false);
  const [tab, setTab] = useState(1);
  const [prompt, setPrompt] = useState("");
  const [frameWork, setFrameWork] = useState(options[0]);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [isNewTabOpen, setIsNewTabOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const iframeRef = useRef(null);

  const ai = new GoogleGenAI({
    apiKey: "AIzaSyAcyBpA62epnS6ERFZ5Ylfm740OrNBlzuQ",
  });

  function extractCode(response) {
    const match = response.match(/```(?:\w+)?\n([\s\S]*?)```/);
    return match ? match[1].trim() : response.trim();
  }

  async function getResponse() {
    if (!prompt.trim()) {
      toast.error("Please enter a valid prompt.");
      return;
    }

    setLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `
          You are an experienced web developer. Generate a modern, responsive UI component for:
          "${prompt}" using ${frameWork.label}.
          Return only a single HTML file code inside Markdown code block.
        `,
      });

      const textResponse = response.text;
      setOutputScreen(true);
      setCode(extractCode(textResponse));
      toast.success("Code generated successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate code. Try again!");
    } finally {
      setLoading(false);
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Code copied to clipboard!");
    } catch {
      toast.error("Failed to copy code.");
    }
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "GeneratedUI.html";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("File downloaded!");
  };

  const refreshPreview = () => {
    if (iframeRef.current) {
      iframeRef.current.srcdoc = "";
      setTimeout(() => {
        iframeRef.current.srcdoc = code;
      }, 100);
      toast.info("Preview refreshed!");
    }
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  // Apply dark/light mode to <html> root element
  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [darkMode]);

  // React-Select custom styles
  const customStyles = {
    control: (base) => ({
      ...base,
      backgroundColor: darkMode ? "#1a1a2e" : "#f3f3f3",
      color: darkMode ? "#fff" : "#000",
      borderColor: darkMode ? "#333" : "#ccc",
      boxShadow: "none",
      borderRadius: "8px",
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: darkMode ? "#1a1a2e" : "#fff",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isFocused
        ? darkMode
          ? "#333"
          : "#eee"
        : darkMode
        ? "#1a1a2e"
        : "#fff",
      color: darkMode ? "#fff" : "#000",
    }),
    singleValue: (base) => ({
      ...base,
      color: darkMode ? "#fff" : "#000",
    }),
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        darkMode ? "bg-[#0f0f1a] text-white" : "bg-[#f3f3f3] text-black"
      }`}
    >
      <Navbar />

      {/* Dark Mode Toggle */}
      <div className="flex justify-end px-10 mt-4">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 p-2 rounded-lg border border-[#16018b] hover:bg-gray-700 dark:hover:bg-gray-200 transition-all"
        >
          <AiOutlineBulb />
          <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-6 px-6 lg:px-20 py-5">
        {/* Left Section */}
        <div className="w-full lg:w-[45%] bg-[#180f35] dark:bg-[#1a1a2e] p-5 rounded-2xl shadow-lg">
          <h3 className="text-xl font-semibold mb-2 text-[grey]">AI Component Generator</h3>
          <p className="text-gray-400 mb-5">
            Describe the component you want, and AI will generate it.
          </p>

          <p className="mb-2 text-[white]">Framework</p>
          <Select
            options={options}
            styles={customStyles}
            value={frameWork}
            onChange={(option) => setFrameWork(option)}
            placeholder="Select Framework"
          />

          <p className="mt-5 mb-2 text-white">Describe your component</p>
          <textarea
            onChange={(e) => setPrompt(e.target.value)}
            value={prompt}
            className="w-full min-h-[200px] bg-[#000105] dark:bg-[#0f0f1a] text-white p-3 rounded-lg outline-none"
            placeholder="e.g. A responsive login form with animation..."
          ></textarea>

          <div className="flex justify-end mt-4">
            <button
              onClick={getResponse}
              disabled={loading}
              className="bg-gradient-to-r from-blue-700 to-pink-500 text-white flex items-center gap-2 px-5 py-3 rounded-lg hover:opacity-80 transition-all"
            >
              <BsStars />
              {loading ? "Generating..." : "Generate"}
            </button>
          </div>
        </div>

        {/* Right Section */}
        <div className="relative w-full lg:w-[50%] h-[75vh] bg-[#180f35] dark:bg-[#1a1a2e] rounded-2xl shadow-lg overflow-hidden">
          {!outputScreen ? (
            <div className="flex flex-col justify-center items-center h-full">
              {loading ? (
                <HashLoader color="#a8187f" />
              ) : (
                <>
                  <div className="p-5 bg-gradient-to-r from-blue-800 to-pink-500 text-3xl rounded-full mb-3">
                    <BiCodeAlt />
                  </div>
                  <p className="text-gray-400">Your component code will appear here...</p>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex">
                <button
                  className={`w-1/2 p-3 ${
                    tab === 1 ? "bg-gradient-to-r from-blue-900 to-pink-700" : ""
                  } text-white`}
                  onClick={() => setTab(1)}
                >
                  Code
                </button>
                <button
                  className={`w-1/2 p-3 ${
                    tab === 2 ? "bg-gradient-to-r from-blue-900 to-pink-700" : ""
                  } text-white`}
                  onClick={() => setTab(2)}
                >
                  Preview
                </button>
              </div>

              {/* Toolbar */}
              <div className="flex justify-end items-center gap-3 px-4 py-2 border-b border-gray-600">
                {tab === 1 ? (
                  <>
                    <button onClick={copyCode} className="p-2 border rounded-xl hover:opacity-70 text-white">
                      <ImCopy />
                    </button>
                    <button
                      onClick={downloadCode}
                      className="p-2 border rounded-xl hover:opacity-70 text-white"
                    >
                      <PiExportBold />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={refreshPreview}
                      className="p-2 border rounded-xl hover:opacity-70 text-white"
                    >
                      <TbRefresh />
                    </button>
                    <button
                      onClick={() => setIsNewTabOpen(true)}
                      className="p-2 border rounded-xl hover:opacity-70 text-white"
                    >
                      <ImNewTab />
                    </button>
                  </>
                )}
              </div>

              {/* Editor / Preview */}
              <div className="h-full">
                {tab === 1 ? (
                  <Editor value={code} height="70vh" theme="vs-dark" language="html" />
                ) : (
                  <iframe
                    ref={iframeRef}
                    srcDoc={code}
                    className="w-full h-[70vh] bg-white"
                    title="preview"
                  ></iframe>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Fullscreen Preview */}
      {isNewTabOpen && (
        <div className="fixed inset-0 bg-white z-50">
          <div className="flex justify-between items-center h-[60px] px-5 bg-gray-100">
            <p className="font-bold text-black">Preview</p>
            <button
              onClick={() => setIsNewTabOpen(false)}
              className="w-10 h-10 border rounded-lg flex items-center justify-center hover:bg-gray-200 bg-black"
            >
              <AiOutlineClose />
            </button>
          </div>
          <iframe srcDoc={code} className="w-full h-[calc(100vh-60px)]"></iframe>
        </div>
      )}
    </div>
  );
};

export default Home;
