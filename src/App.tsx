import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { TrackingModule } from "./TrackingModule";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <TrackingModule />
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4">
        <h2 className="text-xl font-semibold text-primary">NewsTracker</h2>
        <Authenticated>
          <SignOutButton />
        </Authenticated>
      </header>
      <main className="flex-1 p-4">
        <Content />
      </main>
      <Toaster />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const seedCategories = useMutation(api.categories.seedCategories);
  const seedNews = useMutation(api.news.seedSampleNews);

  useEffect(() => {
    // Seed categories and news on app load
    seedCategories();
    seedNews();
  }, [seedCategories, seedNews]);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Authenticated>
        <NewsApp />
      </Authenticated>
      <Unauthenticated>
        <div className="text-center py-12">
          <h1 className="text-4xl font-bold text-primary mb-4">NewsTracker</h1>
          <p className="text-xl text-secondary mb-8">
            Track your interests and get personalized news updates
          </p>
          <SignInForm />
        </div>
      </Unauthenticated>
    </div>
  );
}

function NewsApp() {
  const [activeTab, setActiveTab] = useState<"news" | "preferences" | "admin">("news");
  
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-primary mb-4">Your News Dashboard</h1>
        <div className="flex space-x-4 border-b">
          <button
            onClick={() => setActiveTab("news")}
            className={`px-4 py-2 font-medium ${
              activeTab === "news"
                ? "text-primary border-b-2 border-primary"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Latest News
          </button>
          <button
            onClick={() => setActiveTab("preferences")}
            className={`px-4 py-2 font-medium ${
              activeTab === "preferences"
                ? "text-primary border-b-2 border-primary"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Preferences
          </button>
          <button
            onClick={() => setActiveTab("admin")}
            className={`px-4 py-2 font-medium ${
              activeTab === "admin"
                ? "text-primary border-b-2 border-primary"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Admin
          </button>
        </div>
      </div>

      {activeTab === "news" && <NewsFeed />}
      {activeTab === "preferences" && <CategoryPreferences />}
      {activeTab === "admin" && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Admin Panel</h3>
          <p className="text-gray-600">
            Use the tracking module to visit domains and test the AI company identification.
          </p>
        </div>
      )}
    </div>
  );
}

function NewsFeed() {
  const news = useQuery(api.news.getUserNews, { limit: 20 });

  if (!news) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">No news articles found.</p>
        <p className="text-sm text-gray-400">
          Make sure you've subscribed to some categories in your preferences.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {news.map((article) => (
        <div key={article._id} className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                {article.category}
              </span>
              <span>•</span>
              <span>{article.company}</span>
              <span>•</span>
              <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {article.title}
          </h3>
          <p className="text-gray-600 mb-4 line-clamp-3">
            {article.content}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Source: {article.source}</span>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary-hover font-medium text-sm"
            >
              Read more →
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoryPreferences() {
  const categories = useQuery(api.categories.listActiveCategories);
  const userCategories = useQuery(api.categories.getUserCategories);
  const toggleSubscription = useMutation(api.categories.toggleCategorySubscription);

  if (!categories || !userCategories) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    );
  }

  const isSubscribed = (categoryId: string) => {
    return userCategories.some(
      (uc) => uc._id === categoryId && uc.isSubscribed
    );
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Choose Your Interests</h2>
      <p className="text-gray-600 mb-6">
        Select the topics you're interested in to receive personalized news updates.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((category) => (
          <div
            key={category._id}
            className="bg-white rounded-lg border p-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">{category.name}</h3>
                {category.description && (
                  <p className="text-sm text-gray-500 mt-1">
                    {category.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => toggleSubscription({ categoryId: category._id })}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  isSubscribed(category._id)
                    ? "bg-primary text-white hover:bg-primary-hover"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {isSubscribed(category._id) ? "Subscribed" : "Subscribe"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
