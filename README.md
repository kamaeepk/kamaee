# Kamaee - Freelance Marketplace MVP

A modern freelance marketplace built with Next.js, FastAPI, and Supabase. Connect talented freelancers with clients looking for quality services.

## 🚀 Tech Stack

- **Frontend**: Next.js 14 + TypeScript + TailwindCSS
- **Backend**: FastAPI + Python 3.11
- **Database**: Supabase (PostgreSQL + Auth + Storage)
- **Deployment**: Vercel (Frontend) + Railway (Backend)
- **CI/CD**: GitHub Actions

## 📁 Project Structure

```
kamaee/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # Reusable components
│   │   ├── lib/            # Utilities and configurations
│   │   └── types/          # TypeScript type definitions
│   ├── package.json
│   └── tailwind.config.js
├── backend/                 # FastAPI application
│   ├── app/
│   │   ├── routers/        # API route handlers
│   │   ├── models/         # Pydantic models
│   │   ├── auth.py         # Authentication middleware
│   │   ├── database.py     # Database connection
│   │   └── main.py         # FastAPI app entry point
│   ├── requirements.txt
│   ├── Dockerfile
│   └── railway.toml
├── supabase/               # Database schema and migrations
│   ├── schema.sql          # Complete database schema
│   ├── seed.sql           # Sample data
│   └── README.md
├── .github/workflows/      # CI/CD pipelines
├── .env.example           # Environment variables template
└── README.md
```

## 🛠 Features

### Core Functionality
- **User Authentication**: Email/password signup and login via Supabase Auth
- **Role-based Access**: Buyer, Seller, and Admin roles with appropriate permissions
- **Gig Management**: Create, edit, and manage service offerings
- **Order System**: Complete order lifecycle from creation to completion
- **Admin Dashboard**: User management, content moderation, and analytics

### User Roles

#### Buyers
- Browse and search gigs
- Place orders
- Manage order history
- Rate and review services

#### Sellers
- Create and manage gigs
- Process orders
- Track earnings and analytics
- Manage customer communications

#### Admins
- User management (suspend/unsuspend)
- Content moderation
- Order dispute resolution
- Platform analytics

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Supabase account
- Vercel account (for deployment)
- Railway account (for deployment)

### 1. Clone Repository

```bash
git clone https://github.com/your-username/kamaee.git
cd kamaee
```

### 2. Environment Setup

Copy the environment template:

```bash
cp .env.example .env
```

Fill in your environment variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8000
BACKEND_URL=http://localhost:8000

# FastAPI
DATABASE_URL=postgresql://username:password@localhost:5432/kamaee
SECRET_KEY=your_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Deployment
RAILWAY_DATABASE_URL=your_railway_db_url
VERCEL_URL=your_vercel_url
FRONTEND_URL=http://localhost:3000
```

### 3. Database Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL schema in your Supabase SQL editor:

```bash
# Copy the contents of supabase/schema.sql and run in Supabase SQL editor
```

3. Optionally add sample data:

```bash
# Copy the contents of supabase/seed.sql and run in Supabase SQL editor
```

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at [http://localhost:3000](http://localhost:3000)

### 5. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will be available at [http://localhost:8000](http://localhost:8000)

## 📱 Usage

### For Buyers
1. Sign up with your email and select "Buyer" role
2. Browse available gigs on the homepage
3. Use search and filters to find specific services
4. Click on gigs to view details and place orders
5. Manage your orders from the buyer dashboard

### For Sellers
1. Sign up with your email and select "Seller" role
2. Access the seller dashboard to create your first gig
3. Add title, description, pricing, and delivery time
4. Manage incoming orders and communicate with buyers
5. Track your earnings and performance metrics

### For Admins
1. Admin users are created directly in the database
2. Access admin dashboard at `/admin`
3. Manage users, moderate content, and resolve disputes
4. View platform analytics and statistics

## 🚀 Deployment

### Frontend (Vercel)

1. Connect your GitHub repo to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

**Environment Variables for Vercel:**
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_API_URL
```

### Backend (Railway)

1. Connect your GitHub repo to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically on push to main branch

**Environment Variables for Railway:**
```
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL
SECRET_KEY
FRONTEND_URL
```

### GitHub Actions

The repository includes CI/CD workflows that:
- Run tests and linting on pull requests
- Deploy to production on main branch pushes
- Check code quality and type safety

**Required GitHub Secrets:**
```
# Vercel
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID

# Railway
RAILWAY_TOKEN

# Supabase
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY

# API
SECRET_KEY
DATABASE_URL
```

## 🏗 Development

### Code Structure

- **Frontend**: Uses Next.js App Router with TypeScript
- **Backend**: FastAPI with Pydantic models and Supabase integration
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Authentication**: Supabase Auth with JWT tokens

### Key Design Decisions

1. **Monorepo Structure**: Keeps frontend and backend together for easier development
2. **Supabase Auth**: Handles user authentication and authorization
3. **Row Level Security**: Database-level security for data protection
4. **TypeScript**: Full type safety across the application
5. **TailwindCSS**: Utility-first CSS for rapid UI development

### API Documentation

Once the backend is running, visit [http://localhost:8000/docs](http://localhost:8000/docs) for interactive API documentation.

### Database Schema

See `supabase/README.md` for detailed database schema documentation.

## 🧪 Testing

### Frontend
```bash
cd frontend
npm run type-check
npm run lint
npm run build
```

### Backend
```bash
cd backend
python -m pytest
black --check .
flake8 app/
mypy app/
```

## 🔧 Customization

### Adding New Features

1. **Database Changes**: Update `supabase/schema.sql`
2. **Backend API**: Add new routers in `backend/app/routers/`
3. **Frontend Pages**: Add new pages in `frontend/src/app/`
4. **Types**: Update TypeScript types in `frontend/src/types/`

### Styling

The application uses TailwindCSS with a custom design system:
- Primary colors: Blue tones
- Secondary colors: Gray tones
- Mobile-first responsive design
- Large buttons and touch targets for accessibility

## 📊 Performance

### Optimization Features

- **Next.js Image Optimization**: Automatic image resizing and WebP conversion
- **Static Site Generation**: Pre-built pages for better performance
- **Database Indexing**: Optimized queries with proper indexes
- **CDN**: Vercel Edge Network for global content delivery

## 🔒 Security

### Security Features

- **Row Level Security**: Database-level access control
- **JWT Authentication**: Secure token-based authentication
- **CORS Configuration**: Proper cross-origin request handling
- **Input Validation**: Pydantic models for API validation
- **SQL Injection Protection**: Parameterized queries

## 📝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Standards

- Use TypeScript for all frontend code
- Follow PEP 8 for Python code
- Write descriptive commit messages
- Add tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and the `/supabase/README.md`
- **Issues**: Open an issue on GitHub for bugs or feature requests
- **Discussions**: Use GitHub Discussions for questions and community support

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Basic user authentication
- ✅ Gig creation and browsing
- ✅ Order management
- ✅ Admin dashboard

### Phase 2 (Next)
- [ ] Real-time messaging between buyers and sellers
- [ ] Payment integration (Stripe)
- [ ] File upload and delivery system
- [ ] Advanced search and recommendations
- [ ] Email notifications

### Phase 3 (Future)
- [ ] Mobile app (React Native)
- [ ] Video consultation features
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] API for third-party integrations

---

**Built with ❤️ for the freelance community**