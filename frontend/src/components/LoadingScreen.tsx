import React from 'react';
import { motion } from 'framer-motion';
import { Home, Palette, Users, Sparkles } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  const icons = [
    { Icon: Home, delay: 0 },
    { Icon: Palette, delay: 0.2 },
    { Icon: Users, delay: 0.4 },
    { Icon: Sparkles, delay: 0.6 },
  ];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-village-100 via-village-50 to-craft-100 flex items-center justify-center">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%23ed6312\" fill-opacity=\"0.1\"%3E%3Ccircle cx=\"30\" cy=\"30\" r=\"4\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse"></div>
      </div>

      <div className="relative z-10 text-center">
        {/* Logo Area */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8"
        >
          <div className="relative">
            {/* Main House Icon */}
            <motion.div
              animate={{ 
                rotate: [0, 2, -2, 0],
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="inline-block p-6 bg-white rounded-2xl shadow-2xl mb-4 relative overflow-hidden"
            >
              {/* Shimmer effect */}
              <div className="absolute inset-0 shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
              
              <Home className="w-16 h-16 text-village-500" />
            </motion.div>

            {/* Floating Icons */}
            <div className="absolute -top-2 -right-2">
              {icons.map(({ Icon, delay }, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ 
                    scale: [0, 1.2, 1],
                    rotate: 0,
                    y: [0, -10, 0]
                  }}
                  transition={{ 
                    delay: delay + 1,
                    duration: 1,
                    repeat: Infinity,
                    repeatDelay: 2
                  }}
                  className={`absolute w-8 h-8 text-craft-500 transform`}
                  style={{
                    top: index === 0 ? '-10px' : index === 1 ? '-5px' : index === 2 ? '5px' : '10px',
                    right: index % 2 === 0 ? '-15px' : '-10px'
                  }}
                >
                  <Icon className="w-full h-full" />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-4"
        >
          Village Marketplace
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-xl text-gray-600 mb-8 font-medium"
        >
          Where handcrafted stories come to life
        </motion.p>

        {/* Loading Animation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex items-center justify-center space-x-2"
        >
          {[0, 1, 2].map((index) => (
            <motion.div
              key={index}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 1, 0.3]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: index * 0.2
              }}
              className="w-3 h-3 bg-village-500 rounded-full"
            />
          ))}
        </motion.div>

        {/* Status Text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            delay: 1
          }}
          className="mt-4 text-gray-500 text-sm"
        >
          Preparing your artisan journey...
        </motion.p>

        {/* Feature Highlights */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl"
        >
          {[
            { icon: Sparkles, label: 'AI Stories', color: 'text-purple-500' },
            { icon: Palette, label: 'Enhanced Images', color: 'text-pink-500' },
            { icon: Users, label: 'Meet Artisans', color: 'text-blue-500' },
            { icon: Home, label: 'Village Community', color: 'text-green-500' },
          ].map(({ icon: Icon, label, color }, index) => (
            <motion.div
              key={label}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1.4 + index * 0.1, duration: 0.5 }}
              className="text-center p-3 bg-white/50 rounded-lg backdrop-blur-sm"
            >
              <Icon className={`w-6 h-6 ${color} mx-auto mb-2`} />
              <p className="text-xs text-gray-600 font-medium">{label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Village Scene Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 0.3, scale: 1 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 w-full max-w-md"
        >
          <div className="relative h-24">
            {/* Hills */}
            <motion.div
              animate={{ x: [-2, 2, -2] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-0 w-full h-12 bg-gradient-to-r from-green-200 to-green-300 rounded-full transform scale-x-110"
            />
            
            {/* Trees */}
            {[0, 1, 2].map((index) => (
              <motion.div
                key={index}
                animate={{ 
                  rotate: [0, 1, -1, 0],
                  scale: [1, 1.02, 1]
                }}
                transition={{ 
                  duration: 3 + index,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.5
                }}
                className={`absolute bottom-8 w-4 h-8 bg-green-400 rounded-full`}
                style={{
                  left: `${20 + index * 25}%`,
                  transform: 'translateX(-50%)'
                }}
              />
            ))}
            
            {/* Houses */}
            {[0, 1].map((index) => (
              <motion.div
                key={index}
                animate={{ y: [0, -1, 0] }}
                transition={{ 
                  duration: 2 + index * 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.3
                }}
                className={`absolute bottom-6 w-6 h-6 bg-orange-300 rounded-sm`}
                style={{
                  left: `${30 + index * 40}%`,
                  transform: 'translateX(-50%)'
                }}
              >
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-red-400" />
              </motion.div>
            ))}
          </div>
        </motion.div>
