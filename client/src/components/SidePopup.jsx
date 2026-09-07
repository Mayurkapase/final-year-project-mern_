import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertTriangle } from "lucide-react";

const SidePopup = ({ message, isGood, duration = 3500 }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className={`fixed bottom-6 right-4 sm:right-10 z-50 w-[90%] max-w-sm 
            border-l-4 ${isGood ? 'border-green-500' : 'border-red-500'} 
            bg-[#0e1117] text-white rounded-md shadow-xl 
            backdrop-blur-sm bg-opacity-90`}
        >
          <div className="flex items-start gap-3 p-4 font-mono">
            <div className="pt-1">
              {isGood ? (
                <CheckCircle className="text-green-400 w-6 h-6" />
              ) : (
                <AlertTriangle className="text-red-400 w-6 h-6" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wider uppercase text-gray-400 mb-1">
                {isGood ? "Success" : "Failed"}
              </p>
              <p className="text-sm text-gray-200">{message}</p>
              <motion.div
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: duration / 1000, ease: "linear" }}
                className={`mt-3 h-1 ${isGood ? "bg-green-500" : "bg-red-500"} rounded-full`}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SidePopup;
