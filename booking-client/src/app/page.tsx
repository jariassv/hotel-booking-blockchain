'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { HotelShowcase } from '@/components/HotelShowcase';
import { HotelsSection } from '@/components/HotelsSection';
import { FeaturesSection } from '@/components/FeaturesSection';
import { Footer } from '@/components/Footer';

interface SearchFilters {
  query: string;
  location: string;
  category: string;
  priceRange: string;
  rating: string;
}

export default function ClientLandingPage() {
  const router = useRouter();
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    query: '',
    location: '',
    category: '',
    priceRange: '',
    rating: '',
  });

  const handleSearch = (filters: SearchFilters) => {
    setSearchFilters(filters);
    // Scroll to hotels section
    const hotelsSection = document.getElementById('hotels');
    if (hotelsSection) {
      hotelsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };


  const handleClear = () => {
    setSearchFilters({
      query: '',
      location: '',
      category: '',
      priceRange: '',
      rating: '',
    });
  };

  const handleHotelClick = (hotelId: string) => {
    router.push(`/hotel/${hotelId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header />
      <HeroSection 
        onSearch={handleSearch}
        onClear={handleClear}
        isLoading={false}
      />
      
      <HotelShowcase />
      
      <HotelsSection 
        searchFilters={searchFilters}
        onHotelClick={handleHotelClick}
      />
      <FeaturesSection />
      <Footer />
    </div>
  );
}