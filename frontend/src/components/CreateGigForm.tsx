'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-provider'
import { createClient } from '@/lib/supabase'
import { apiClient } from '@/lib/api-client'
import { Upload, X, DollarSign, Calendar, Package } from 'lucide-react'

interface CreateGigFormProps {
    onSuccess?: () => void
    onCancel?: () => void
    initialData?: {
        id?: string
        title: string
        description: string
        price: number
        delivery_days: number
        category: string
        images: string[]
        status?: string
    }
    isEditMode?: boolean
}

const categories = [
    'Design',
    'Development',
    'Writing',
    'Video',
    'Marketing',
    'Music',
    'Business',
    'Lifestyle'
]

export default function CreateGigForm({ onSuccess, onCancel, initialData, isEditMode = false }: CreateGigFormProps) {
    const { user } = useAuth()
    const supabase = createClient()

    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        description: initialData?.description || '',
        price: initialData?.price?.toString() || '',
        delivery_days: initialData?.delivery_days?.toString() || '',
        category: initialData?.category || ''
    })

    const [images, setImages] = useState<File[]>([])
    const [existingImages, setExistingImages] = useState<string[]>(initialData?.images || [])
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState('')

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])

        // Check total image count (existing + new)
        if (existingImages.length + images.length + files.length > 5) {
            setError('Maximum 5 images allowed')
            return
        }        // Check file size (max 5MB per image)
        const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024)
        if (oversizedFiles.length > 0) {
            setError('Images must be less than 5MB each')
            return
        }

        setImages(prev => [...prev, ...files])
        setError('')
    }

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index))
    }

    const removeExistingImage = (index: number) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index))
    }

    const uploadImages = async (): Promise<string[]> => {
        if (images.length === 0) return []

        const uploadedUrls: string[] = []

        for (const image of images) {
            const fileName = `${user?.id}/${Date.now()}-${image.name}`

            const { data, error } = await supabase.storage
                .from('gig-images')
                .upload(fileName, image)

            if (error) {
                console.error('Error uploading image:', error)
                throw new Error(`Failed to upload image: ${image.name}`)
            }

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('gig-images')
                .getPublicUrl(data.path)

            uploadedUrls.push(publicUrl)
        }

        return uploadedUrls
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setUploading(true)
        setError('')

        try {
            // Validate form
            if (!formData.title || !formData.description || !formData.price || !formData.delivery_days || !formData.category) {
                throw new Error('Please fill in all fields')
            }

            // Upload images first (if any new images)
            let allImageUrls: string[] = [...existingImages]
            if (images.length > 0) {
                const newImageUrls = await uploadImages()
                allImageUrls = [...allImageUrls, ...newImageUrls]
            }

            if (isEditMode && initialData?.id) {
                // Update existing gig
                await apiClient.updateGig(initialData.id, {
                    title: formData.title,
                    description: formData.description,
                    price: parseFloat(formData.price),
                    delivery_days: parseInt(formData.delivery_days),
                    category: formData.category,
                    images: allImageUrls
                })
            } else {
                // Create new gig
                await apiClient.createGig({
                    title: formData.title,
                    description: formData.description,
                    price: parseFloat(formData.price),
                    delivery_days: parseInt(formData.delivery_days),
                    category: formData.category,
                    images: allImageUrls
                })
            }

            // Success - reset form if creating
            if (!isEditMode) {
                setFormData({
                    title: '',
                    description: '',
                    price: '',
                    delivery_days: '',
                    category: ''
                })
                setImages([])
            }

            if (onSuccess) {
                onSuccess()
            }

        } catch (err: any) {
            console.error(`Error ${isEditMode ? 'updating' : 'creating'} gig:`, err)
            setError(err.message || `Failed to ${isEditMode ? 'update' : 'create'} gig`)
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    {isEditMode ? 'Edit Gig' : 'Create New Gig'}
                </h2>
                {onCancel && (
                    <button
                        onClick={onCancel}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <X size={24} />
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
                    <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div>
                    <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                        Gig Title *
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Package className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            placeholder="I will design a professional logo for your business"
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-900 placeholder-gray-500"
                            maxLength={80}
                            required
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{formData.title.length}/80 characters</p>
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                        Description *
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Describe your service in detail. What will you deliver? What's included? What are your requirements?"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-900 placeholder-gray-500 h-32 resize-none"
                        maxLength={1200}
                        required
                    />
                    <p className="text-xs text-gray-500 mt-1">{formData.description.length}/1200 characters</p>
                </div>

                {/* Price and Delivery */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Price */}
                    <div>
                        <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-2">
                            Price (USD) *
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <DollarSign className="w-5 h-5 text-gray-400" />
                            </div>
                            <input
                                type="number"
                                id="price"
                                name="price"
                                value={formData.price}
                                onChange={handleInputChange}
                                placeholder="25"
                                min="5"
                                max="10000"
                                step="0.01"
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-900 placeholder-gray-500"
                                required
                            />
                        </div>
                    </div>

                    {/* Delivery Days */}
                    <div>
                        <label htmlFor="delivery_days" className="block text-sm font-semibold text-gray-700 mb-2">
                            Delivery Time (Days) *
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="w-5 h-5 text-gray-400" />
                            </div>
                            <input
                                type="number"
                                id="delivery_days"
                                name="delivery_days"
                                value={formData.delivery_days}
                                onChange={handleInputChange}
                                placeholder="3"
                                min="1"
                                max="365"
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-900 placeholder-gray-500"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Category */}
                <div>
                    <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                        Category *
                    </label>
                    <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 focus:bg-white text-gray-900"
                        required
                    >
                        <option value="">Select a category</option>
                        {categories.map(category => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Image Upload */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Images (Optional)
                    </label>
                    <div className="space-y-4">
                        {/* Upload Button */}
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-600 mb-2">
                                Upload images to showcase your work
                            </p>
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                                id="image-upload"
                            />
                            <label
                                htmlFor="image-upload"
                                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                            >
                                Choose Images
                            </label>
                            <p className="text-xs text-gray-500 mt-2">
                                Max 5 images, 5MB each. PNG, JPG, GIF
                            </p>
                        </div>

                        {/* Image Preview */}
                        {(existingImages.length > 0 || images.length > 0) && (
                            <div className="space-y-4">
                                {existingImages.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700 mb-2">Current Images</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {existingImages.map((imageUrl, index) => (
                                                <div key={`existing-${index}`} className="relative">
                                                    <img
                                                        src={imageUrl}
                                                        alt={`Current ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg border border-gray-200"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeExistingImage(index)}
                                                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {images.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700 mb-2">New Images</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {images.map((image, index) => (
                                                <div key={`new-${index}`} className="relative">
                                                    <img
                                                        src={URL.createObjectURL(image)}
                                                        alt={`Preview ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg border border-gray-200"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImage(index)}
                                                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                                                    >
                                                        <X size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex gap-4 pt-4">
                    <button
                        type="submit"
                        disabled={uploading}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
                    >
                        {uploading ? (
                            <div className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {isEditMode ? 'Updating Gig...' : 'Creating Gig...'}
                            </div>
                        ) : (
                            isEditMode ? 'Update Gig' : 'Create Gig'
                        )}
                    </button>

                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    )
}