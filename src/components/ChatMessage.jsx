import React from 'react'
import { User,Bot,AlertCircle } from 'lucide-react'

export default function ChatMessage({message}) {
const {role,content} = message;

if(role === 'system'){
    return(
        <div className='flex justify-center my-4'>
            <div className='bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 max-w-2xl flex items-start space-x-2'>
                <AlertCircle className='w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5'/>
                <p  className='text-sm text-yellow-800'>{content}</p>
            </div>
        </div>
    )
}
  return (
    <div className={`flex ${role==='user' ? 'justify-end' :'justify-start'} mb-4`}>
        <div className={`flex items-start space-x-3 max-w-[80%] ${role==='user' ? 'flex-row-reverse space-x-reverse':''}`}>
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          role === 'user' 
            ? 'bg-blue-500' 
            : 'bg-gradient-to-br from-purple-500 to-indigo-600'
        }`}>
            {
                role === 'user' ? (
                    <User className='w-5 h-5 text-white'/>
                ) : (
                    <Bot  className='w-5 h-5 text-white'/>
                )
            }
            </div>
            <div className={`rounded-2xl px-4 py-3 ${
          role === 'user'
            ? 'bg-blue-500 text-white'
            : 'bg-white text-gray-800 shadow-sm border border-gray-200'
        }`}>
          <p className="text-sm whitespace-pre-wrap leading-relaxed">{content}</p>
        </div>
        </div>
    </div>
  )
}
