'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import {
    MessageCircle,
    Search,
    Send,
    Paperclip,
    MoreVertical,
    Clock,
    CheckCheck,
    Star
} from 'lucide-react'
import Image from 'next/image'

interface Message {
    id: string
    content: string
    timestamp: string
    sender: 'user' | 'other'
    read: boolean
}

interface Conversation {
    id: string
    otherUser: {
        id: string
        name: string
        avatar?: string
        role: 'buyer' | 'seller'
    }
    lastMessage: string
    lastMessageTime: string
    unreadCount: number
    orderId?: string
    gigTitle?: string
    messages: Message[]
}

export default function SellerMessages() {
    const { user } = useAuth()
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
    const [newMessage, setNewMessage] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Mock data for demonstration
        const mockConversations: Conversation[] = [
            {
                id: '1',
                otherUser: {
                    id: 'buyer1',
                    name: 'Sarah Johnson',
                    avatar: '',
                    role: 'buyer'
                },
                lastMessage: 'Thank you for the quick delivery!',
                lastMessageTime: '2 hours ago',
                unreadCount: 0,
                orderId: 'order_123',
                gigTitle: 'Logo Design for Startup',
                messages: [
                    {
                        id: '1',
                        content: 'Hi! I\'m interested in your logo design service.',
                        timestamp: '10:30 AM',
                        sender: 'other',
                        read: true
                    },
                    {
                        id: '2',
                        content: 'Hello! I\'d be happy to help you with your logo design. Could you tell me more about your requirements?',
                        timestamp: '10:35 AM',
                        sender: 'user',
                        read: true
                    },
                    {
                        id: '3',
                        content: 'Sure! I need a modern logo for my tech startup. The company name is "TechFlow".',
                        timestamp: '10:40 AM',
                        sender: 'other',
                        read: true
                    },
                    {
                        id: '4',
                        content: 'Great! I can definitely create a modern logo for TechFlow. I\'ll start working on some concepts and have the first draft ready within 24 hours.',
                        timestamp: '10:45 AM',
                        sender: 'user',
                        read: true
                    },
                    {
                        id: '5',
                        content: 'Thank you for the quick delivery!',
                        timestamp: '2:15 PM',
                        sender: 'other',
                        read: true
                    }
                ]
            },
            {
                id: '2',
                otherUser: {
                    id: 'buyer2',
                    name: 'Mike Chen',
                    avatar: '',
                    role: 'buyer'
                },
                lastMessage: 'When can you start the project?',
                lastMessageTime: '1 day ago',
                unreadCount: 2,
                orderId: 'order_124',
                gigTitle: 'Website Development',
                messages: [
                    {
                        id: '1',
                        content: 'I\'d like to order your website development service.',
                        timestamp: 'Yesterday 3:20 PM',
                        sender: 'other',
                        read: true
                    },
                    {
                        id: '2',
                        content: 'Excellent! I\'ll be happy to work on your website. What type of website do you need?',
                        timestamp: 'Yesterday 3:25 PM',
                        sender: 'user',
                        read: true
                    },
                    {
                        id: '3',
                        content: 'I need an e-commerce website for my online store.',
                        timestamp: 'Yesterday 4:10 PM',
                        sender: 'other',
                        read: false
                    },
                    {
                        id: '4',
                        content: 'When can you start the project?',
                        timestamp: 'Yesterday 4:15 PM',
                        sender: 'other',
                        read: false
                    }
                ]
            },
            {
                id: '3',
                otherUser: {
                    id: 'buyer3',
                    name: 'Emily Davis',
                    avatar: '',
                    role: 'buyer'
                },
                lastMessage: 'Perfect! Exactly what I was looking for.',
                lastMessageTime: '3 days ago',
                unreadCount: 0,
                gigTitle: 'Brand Identity Package',
                messages: [
                    {
                        id: '1',
                        content: 'Perfect! Exactly what I was looking for.',
                        timestamp: '3 days ago',
                        sender: 'other',
                        read: true
                    }
                ]
            }
        ]

        setConversations(mockConversations)
        setLoading(false)
    }, [])

    const filteredConversations = conversations.filter(conv =>
        conv.otherUser.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.gigTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const selectedConv = conversations.find(conv => conv.id === selectedConversation)

    const handleSendMessage = () => {
        if (!newMessage.trim() || !selectedConversation) return

        const message: Message = {
            id: Date.now().toString(),
            content: newMessage.trim(),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sender: 'user',
            read: true
        }

        setConversations(prev => prev.map(conv => {
            if (conv.id === selectedConversation) {
                return {
                    ...conv,
                    messages: [...conv.messages, message],
                    lastMessage: newMessage.trim(),
                    lastMessageTime: 'now'
                }
            }
            return conv
        }))

        setNewMessage('')
    }

    if (loading) {
        return (
            <ProtectedRoute allowedRoles={['seller']}>
                <DashboardLayout title="Messages">
                    <div className="h-screen flex">
                        <div className="w-1/3 animate-pulse">
                            <div className="h-full bg-gray-200"></div>
                        </div>
                        <div className="flex-1 animate-pulse">
                            <div className="h-full bg-gray-100"></div>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        )
    }

    return (
        <ProtectedRoute allowedRoles={['seller']}>
            <DashboardLayout title="Messages">
                <div className="h-[calc(100vh-64px)] flex bg-gray-50">
                    {/* Conversations List */}
                    <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
                        {/* Header */}
                        <div className="p-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-900 mb-3">Messages</h2>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search conversations..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                                />
                            </div>
                        </div>

                        {/* Conversations */}
                        <div className="flex-1 overflow-y-auto">
                            {filteredConversations.length === 0 ? (
                                <div className="p-4 text-center text-gray-500">
                                    <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                    <p>No conversations found</p>
                                </div>
                            ) : (
                                filteredConversations.map((conversation) => (
                                    <div
                                        key={conversation.id}
                                        onClick={() => setSelectedConversation(conversation.id)}
                                        className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedConversation === conversation.id ? 'bg-blue-50 border-blue-200' : ''
                                            }`}
                                    >
                                        <div className="flex items-start space-x-3">
                                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                                                <span className="text-sm font-medium text-gray-600">
                                                    {conversation.otherUser.name[0].toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start">
                                                    <h3 className="font-medium text-gray-900 truncate">
                                                        {conversation.otherUser.name}
                                                    </h3>
                                                    <span className="text-xs text-gray-500 flex-shrink-0">
                                                        {conversation.lastMessageTime}
                                                    </span>
                                                </div>
                                                {conversation.gigTitle && (
                                                    <p className="text-xs text-blue-600 mb-1">
                                                        {conversation.gigTitle}
                                                    </p>
                                                )}
                                                <div className="flex justify-between items-center">
                                                    <p className="text-sm text-gray-600 truncate">
                                                        {conversation.lastMessage}
                                                    </p>
                                                    {conversation.unreadCount > 0 && (
                                                        <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                                            {conversation.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col">
                        {selectedConv ? (
                            <>
                                {/* Chat Header */}
                                <div className="bg-white border-b border-gray-200 p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-medium text-gray-600">
                                                    {selectedConv.otherUser.name[0].toUpperCase()}
                                                </span>
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">
                                                    {selectedConv.otherUser.name}
                                                </h3>
                                                {selectedConv.gigTitle && (
                                                    <p className="text-sm text-gray-600">
                                                        {selectedConv.gigTitle}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <button className="p-2 text-gray-400 hover:text-gray-600">
                                            <MoreVertical className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {selectedConv.messages.map((message) => (
                                        <div
                                            key={message.id}
                                            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.sender === 'user'
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-gray-200 text-gray-900'
                                                    }`}
                                            >
                                                <p className="text-sm">{message.content}</p>
                                                <div className={`flex items-center justify-end mt-1 space-x-1 ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                                                    }`}>
                                                    <span className="text-xs">{message.timestamp}</span>
                                                    {message.sender === 'user' && (
                                                        <CheckCheck className="w-3 h-3" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Message Input */}
                                <div className="bg-white border-t border-gray-200 p-4">
                                    <div className="flex items-center space-x-2">
                                        <button className="p-2 text-gray-400 hover:text-gray-600">
                                            <Paperclip className="w-5 h-5" />
                                        </button>
                                        <div className="flex-1 relative">
                                            <input
                                                type="text"
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                                placeholder="Type your message..."
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder-gray-500"
                                            />
                                        </div>
                                        <button
                                            onClick={handleSendMessage}
                                            disabled={!newMessage.trim()}
                                            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Send className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex items-center justify-center bg-gray-50">
                                <div className="text-center">
                                    <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                                        Select a conversation
                                    </h3>
                                    <p className="text-gray-600">
                                        Choose a conversation from the sidebar to start messaging
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    )
}