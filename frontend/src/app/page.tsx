import Link from 'next/link'
import GigBrowser from '@/components/GigBrowser'
import { Header } from '@/components/header'

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            <Header />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-20">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute inset-0">
                    <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full animate-pulse"></div>
                    <div className="absolute top-32 right-20 w-16 h-16 bg-white/10 rounded-full animate-pulse delay-1000"></div>
                    <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-white/10 rounded-full animate-pulse delay-2000"></div>
                </div>
                <div className="relative max-w-6xl mx-auto px-4 text-center">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                        Find the Perfect Freelancer
                    </h1>
                    <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">
                        Connect with talented professionals and get your projects done with excellence
                    </p>
                    <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm">
                        <div className="flex items-center bg-white/20 rounded-full px-4 py-2 backdrop-blur-sm">
                            <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                            1M+ Projects Completed
                        </div>
                        <div className="flex items-center bg-white/20 rounded-full px-4 py-2 backdrop-blur-sm">
                            <span className="w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                            500K+ Happy Clients
                        </div>
                        <div className="flex items-center bg-white/20 rounded-full px-4 py-2 backdrop-blur-sm">
                            <span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>
                            24/7 Support
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-20 bg-white">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">How Kamaee Works</h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Getting your project done is easier than ever
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-2xl font-bold text-white">1</span>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-4">Browse Services</h3>
                            <p className="text-gray-600">
                                Search through thousands of services from talented freelancers worldwide
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-2xl font-bold text-white">2</span>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-4">Place Your Order</h3>
                            <p className="text-gray-600">
                                Choose the perfect service and place your order with just a few clicks
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-2xl font-bold text-white">3</span>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-4">Get Results</h3>
                            <p className="text-gray-600">
                                Receive high-quality work delivered on time, every time
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular Categories */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Categories</h2>
                        <p className="text-lg text-gray-600">Explore our most in-demand services</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            { name: 'Design', icon: '🎨', count: '1,200+' },
                            { name: 'Development', icon: '💻', count: '800+' },
                            { name: 'Writing', icon: '✍️', count: '600+' },
                            { name: 'Video', icon: '🎬', count: '400+' },
                            { name: 'Marketing', icon: '📈', count: '500+' },
                            { name: 'Music', icon: '🎵', count: '300+' },
                            { name: 'Business', icon: '💼', count: '700+' },
                            { name: 'Lifestyle', icon: '🌟', count: '200+' }
                        ].map((category) => (
                            <Link
                                key={category.name}
                                href={`/?category=${category.name}`}
                                className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-all duration-300 transform hover:scale-105 border border-gray-100"
                            >
                                <div className="text-3xl mb-3">{category.icon}</div>
                                <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
                                <p className="text-sm text-gray-500">{category.count} services</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Services Section */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Services</h2>
                        <p className="text-lg text-gray-600">Discover amazing services from top-rated freelancers</p>
                    </div>

                    {/* Gig Browser Component */}
                    <GigBrowser />
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
                    <p className="text-xl mb-8 opacity-90">
                        Join thousands of satisfied customers who have found their perfect freelancer
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/auth/signup"
                            className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors transform hover:scale-105"
                        >
                            Start as a Buyer
                        </Link>
                        <Link
                            href="/auth/signup"
                            className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-colors transform hover:scale-105"
                        >
                            Become a Seller
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    )
}