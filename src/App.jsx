import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  List,
  MapPin,
  Radar,
  SearchX,
  Sparkles,
} from 'lucide-react';
import Navbar from './components/Navbar';
import NearbyRadarView from './components/NearbyRadarView';
import PersonDetailModal from './components/PersonDetailModal';
import RequestCard from './components/RequestCard';
import PostRequestModal from './components/PostRequestModal';
import ActiveMatchView from './components/ActiveMatchView';
import HistoryTab from './components/HistoryTab';
import WelcomeScreen from './components/WelcomeScreen';
import MatchingRadarScreen from './components/MatchingRadarScreen';
import {
  INITIAL_HISTORY,
  INITIAL_REQUESTS,
  LEGACY_DEMO_REQUEST_IDS,
} from './data/mockRequests';
import {
  USER_HUB,
  calculateDistanceMeters,
  formatINR,
  generateOtp,
} from './utils/geo';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from './utils/storage';

function loadInitialRequests() {
  const savedRequests = loadFromStorage(STORAGE_KEYS.requests, INITIAL_REQUESTS);
  return savedRequests.filter(
    (request) => !request.isMine && !LEGACY_DEMO_REQUEST_IDS.includes(request.id)
  );
}

export default function App() {
  const [requests, setRequests] = useState(loadInitialRequests);
  const [history, setHistory] = useState(() => {
    const savedHistory = loadFromStorage(STORAGE_KEYS.history, INITIAL_HISTORY);
    return savedHistory.filter((entry) => !['hist-1', 'hist-2'].includes(entry.id));
  });
  const [activeMatchState, setActiveMatchState] = useState(() => {
    const savedMatch = loadFromStorage(STORAGE_KEYS.activeMatch, null);
    return LEGACY_DEMO_REQUEST_IDS.includes(savedMatch?.match?.id)
      ? null
      : savedMatch;
  });
  const [mode, setMode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.mode, 'need_cash')
  );
  const [radius, setRadius] = useState(() =>
    loadFromStorage(STORAGE_KEYS.radius, 1000)
  );

  const [entryStep, setEntryStep] = useState('welcome'); // 'welcome' | 'radar' | 'app'
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'active' | 'history'
  const [feedScope, setFeedScope] = useState('matching'); // 'matching' | 'all'
  const [selectedId, setSelectedId] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [isPostOpen, setIsPostOpen] = useState(false);
  const [mobileView, setMobileView] = useState('split'); // 'map' | 'list' | 'split'
  const [toast, setToast] = useState(null);

  // Persist to localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.requests, requests);
  }, [requests]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.history, history);
  }, [history]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.activeMatch, activeMatchState);
  }, [activeMatchState]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.mode, mode);
  }, [mode]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.radius, radius);
  }, [radius]);

  const showToast = useCallback((text) => {
    setToast(text);
    const id = setTimeout(() => {
      setToast((prev) => (prev === text ? null : prev));
    }, 3000);
    return () => clearTimeout(id);
  }, []);

  // Annotate requests with live distance from user
  const enrichedRequests = useMemo(() => {
    return requests
      .map((req) => ({
        ...req,
        distanceMeters: calculateDistanceMeters(
          USER_HUB.lat,
          USER_HUB.lng,
          req.lat,
          req.lng
        ),
      }))
      .sort((a, b) => {
        if (a.isMine && !b.isMine) return -1;
        if (!a.isMine && b.isMine) return 1;
        return a.distanceMeters - b.distanceMeters;
      });
  }, [requests]);

  const desiredPeerType = mode === 'need_cash' ? 'need_upi' : 'need_cash';

  const requestsInRadius = useMemo(() => {
    return enrichedRequests.filter(
      (req) => !req.isMine && req.distanceMeters <= radius
    );
  }, [enrichedRequests, radius]);

  const matchingRequests = useMemo(() => {
    return requestsInRadius.filter(
      (req) => req.type === desiredPeerType
    );
  }, [requestsInRadius, desiredPeerType]);

  const visibleFeed = feedScope === 'all' ? requestsInRadius : matchingRequests;

  const handleSelectProfile = useCallback(
    (id) => {
      setSelectedId(id);
      setDetailId(id);
      const target = requests.find((r) => r.id === id);
      if (target && !target.isMine && target.type !== desiredPeerType) {
        setFeedScope('all');
      }
      // Smoothly highlight the matching card in the feed
      setTimeout(() => {
        const el = document.getElementById(`request-card-${id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    },
    [requests, desiredPeerType]
  );

  const detailRequest = useMemo(() => {
    if (!detailId) return null;
    return enrichedRequests.find((r) => r.id === detailId) || null;
  }, [detailId, enrichedRequests]);

  const handlePostRequest = ({ type, amount, radius: selectedRadius }) => {
    const newReq = {
      id: `req-mine-${Date.now()}`,
      name: 'You',
      avatarColor:
        type === 'need_cash'
          ? 'bg-blue-100 text-blue-700'
          : 'bg-emerald-100 text-emerald-700',
      initials: 'YO',
      verified: true,
      rating: 4.9,
      completedSwaps: history.length,
      type,
      amount,
      tip: 0,
      spot: 'Indiranagar Metro Gate 2',
      note: '',
      lat: USER_HUB.lat,
      lng: USER_HUB.lng,
      createdAt: Date.now(),
      isMine: true,
    };

    setRequests((prev) => [...prev.filter((request) => !request.isMine), newReq]);
    setIsPostOpen(false);
    setMode(type);
    setRadius(selectedRadius);
    setSelectedId(newReq.id);
    setFeedScope('matching');
    setActiveTab('explore');
    setEntryStep('radar');
  };

  const handleDeleteMine = (id) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    if (selectedId === id) setSelectedId(null);
    showToast('Removed your request from the map.');
  };

  const handleAcceptMatch = (request) => {
    const otp = generateOtp();
    const initialMessage = {
      id: `msg-init-${Date.now()}`,
      sender: 'peer',
      text: `Hi! I accepted the swap for ${formatINR(request.amount)}. Let's meet at ${request.spot}!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setActiveMatchState({
      match: {
        ...request,
        otp,
      },
      messages: [initialMessage],
    });
    setActiveTab('active');
    showToast(`Matched with ${request.name}!`);
  };

  const handleSendMessage = (msg) => {
    setActiveMatchState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: [...prev.messages, msg],
      };
    });
  };

  const handleCancelMatch = () => {
    setActiveMatchState(null);
    setActiveTab('explore');
    showToast('Match cancelled. Back to Explore.');
  };

  const handleCompleteExchange = (ratingGiven, tags) => {
    if (!activeMatchState?.match) return;
    const m = activeMatchState.match;
    const entry = {
      id: `hist-${Date.now()}`,
      peerName: m.name,
      peerInitials: m.initials,
      peerAvatarColor: m.avatarColor,
      receivedType: m.type === 'need_upi' ? 'cash' : 'upi',
      amount: m.amount,
      tip: m.tip || 0,
      spot: m.spot,
      completedAt: Date.now(),
      ratingGiven,
      tags,
      otpVerified: true,
    };

    setHistory((prev) => [entry, ...prev]);
    // Remove matched listing so feed feels fresh
    setRequests((prev) => prev.filter((r) => r.id !== m.id));
    setActiveMatchState(null);
    setSelectedId(null);
    setActiveTab('history');
    showToast('Exchange saved to Recent History!');
  };

  const activeMatchDistance = activeMatchState?.match
    ? calculateDistanceMeters(
        USER_HUB.lat,
        USER_HUB.lng,
        activeMatchState.match.lat,
        activeMatchState.match.lng
      )
    : 0;

  if (entryStep === 'welcome') {
    const cashOfferCount = requests.filter(
      (r) => !r.isMine && r.type === 'need_upi'
    ).length;
    const upiOfferCount = requests.filter(
      (r) => !r.isMine && r.type === 'need_cash'
    ).length;

    return (
      <WelcomeScreen
        initialMode={mode}
        cashOfferCount={cashOfferCount}
        upiOfferCount={upiOfferCount}
        onSelectMode={(chosenMode) => {
          setMode(chosenMode);
          setFeedScope('matching');
          setSelectedId(null);
          setActiveTab('explore');
          setEntryStep('app');
          setIsPostOpen(true);
        }}
      />
    );
  }

  if (entryStep === 'radar') {
    const radarPeers = enrichedRequests.filter((r) => !r.isMine);
    return (
      <MatchingRadarScreen
        mode={mode}
        peers={radarPeers}
        onComplete={() => {
          setEntryStep('app');
          showToast('Your request is live. Nearby matches are ready.');
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          setSelectedId(null);
          setIsPostOpen(true);
        }}
        radius={radius}
        onRadiusChange={setRadius}
        hasActiveMatch={Boolean(activeMatchState?.match)}
        historyCount={history.length}
        matchCount={matchingRequests.filter((r) => !r.isMine).length}
      />

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'explore' && (
          <div className="mx-auto max-w-7xl px-3 py-4 pb-24 sm:px-6 lg:py-5 lg:pb-8">
            {/* Active match quick-resume banner */}
            {activeMatchState?.match && (
              <button
                type="button"
                onClick={() => setActiveTab('active')}
                className="mb-4 flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-left text-xs font-medium text-emerald-900 shadow-xs transition hover:bg-emerald-100 sm:text-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  </span>
                  <span>
                    Active meetup with{' '}
                    <strong>{activeMatchState.match.name}</strong> (
                    <span className="tabular-nums font-semibold">
                      {formatINR(activeMatchState.match.amount)}
                    </span>
                    ) — ready for OTP handover
                  </span>
                </span>
                <span className="shrink-0 font-bold text-emerald-700">
                  Open →
                </span>
              </button>
            )}

            {/* Mobile Radar / List Switcher */}
            <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
              <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setMobileView('split')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    mobileView === 'split'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600'
                  }`}
                >
                  Both
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView('map')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    mobileView === 'map'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600'
                  }`}
                >
                  <Radar className="h-3.5 w-3.5" />
                  Radar
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    mobileView === 'list'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  Feed
                </button>
              </div>

              <span className="tabular-nums text-xs font-medium text-slate-500">
                {visibleFeed.length} listed
              </span>
            </div>

            {/* Split-View: Interactive Radar Left, Live Request Feed Right */}
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Radar Column */}
              <div
                className={`${
                  mobileView === 'list' ? 'hidden lg:block' : 'block'
                } min-w-0 lg:col-span-7`}
              >
                <div className="lg:sticky lg:top-[142px]">
                  <NearbyRadarView
                    requests={requestsInRadius}
                    mode={mode}
                    radius={radius}
                    selectedId={selectedId}
                    onSelectProfile={handleSelectProfile}
                    showAllPins={feedScope === 'all'}
                    className={
                      mobileView === 'map'
                        ? 'min-h-[460px] w-full'
                        : 'w-full lg:min-h-[calc(100vh-172px)]'
                    }
                  />
                </div>
              </div>

              {/* Request Feed Column */}
              <section
                className={`${
                  mobileView === 'map' ? 'hidden lg:block' : 'block'
                } min-w-0 lg:col-span-5`}
                aria-label="Live request feed"
              >
                {/* Feed Header + Filter */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h1 className="text-base font-bold tracking-tight text-[#0F172A]">
                      {feedScope === 'matching'
                        ? mode === 'need_cash'
                          ? 'People Offering Cash Nearby'
                          : 'People Offering UPI Nearby'
                        : 'All Nearby Requests'}
                    </h1>
                    <p className="text-xs text-slate-500">
                      Click any person’s profile to see all their details
                    </p>
                  </div>

                  <div className="inline-flex rounded-full border border-[#E2E8F0] bg-white p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setFeedScope('matching')}
                      className={`rounded-full px-2.5 py-1 transition ${
                        feedScope === 'matching'
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-500 hover:text-[#0F172A]'
                      }`}
                    >
                      Matches
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedScope('all')}
                      className={`rounded-full px-2.5 py-1 transition ${
                        feedScope === 'all'
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-500 hover:text-[#0F172A]'
                      }`}
                    >
                      All ({requestsInRadius.length})
                    </button>
                  </div>
                </div>

                {/* Feed Cards */}
                <div className="space-y-3">
                  {visibleFeed.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
                      <SearchX className="mx-auto h-9 w-9 text-slate-300" />
                      <h2 className="mt-3 text-sm font-bold text-[#0F172A]">
                        No live profiles within {radius < 1000 ? `${radius} m` : `${radius / 1000} km`}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        No nearby users have shared a request yet. Try expanding your search radius later.
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        {radius < 2000 && (
                          <button
                            type="button"
                            onClick={() => setRadius(2000)}
                            className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            Expand to 2 km
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    visibleFeed.map((req) => (
                      <RequestCard
                        key={req.id}
                        request={req}
                        distanceMeters={req.distanceMeters}
                        isSelected={req.id === selectedId}
                        isMatchingMode={req.type === desiredPeerType}
                        onSelect={handleSelectProfile}
                        onAccept={handleAcceptMatch}
                        onDeleteMine={handleDeleteMine}
                      />
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'active' && (
          <ActiveMatchView
            match={activeMatchState?.match || null}
            distanceMeters={activeMatchDistance}
            messages={activeMatchState?.messages || []}
            onSendMessage={handleSendMessage}
            onCancelMatch={handleCancelMatch}
            onCompleteExchange={handleCompleteExchange}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'history' && <HistoryTab history={history} />}
      </main>

      {/* Subtle Footer Disclaimer on Desktop */}
      <footer className="hidden border-t border-[#E2E8F0] bg-white py-3 text-center text-xs text-slate-400 lg:block">
        NearMoney is a peer discovery &amp; matching layer only — no in-app wallet or escrow. Always exchange at well-lit public spots and verify with the 4-digit OTP.
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#E2E8F0] bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden"
        aria-label="Mobile navigation"
      >
        <button
          type="button"
          onClick={() => setActiveTab('explore')}
          className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold ${
            activeTab === 'explore' ? 'text-[#2563EB]' : 'text-slate-500'
          }`}
        >
          <MapPin className="h-5 w-5" />
          Explore
        </button>


        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold ${
            activeTab === 'active' ? 'text-[#10B981]' : 'text-slate-500'
          }`}
        >
          <Sparkles className="h-5 w-5" />
          Active
          {activeMatchState?.match && (
            <span className="absolute right-[28%] top-1 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold ${
            activeTab === 'history' ? 'text-[#0F172A]' : 'text-slate-500'
          }`}
        >
          <Clock className="h-5 w-5" />
          History
        </button>
      </nav>

      {/* Person Profile Full Details Modal */}
      <PersonDetailModal
        request={detailRequest}
        distanceMeters={detailRequest?.distanceMeters || 0}
        onClose={() => setDetailId(null)}
        onAccept={handleAcceptMatch}
        onDeleteMine={handleDeleteMine}
      />

      {/* Post Request Modal / Drawer */}
      <PostRequestModal
        isOpen={isPostOpen}
        defaultType={mode}
        onClose={() => setIsPostOpen(false)}
        onSubmit={handlePostRequest}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="animate-fade-up fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-slate-700 bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
    </div>
  );
}
