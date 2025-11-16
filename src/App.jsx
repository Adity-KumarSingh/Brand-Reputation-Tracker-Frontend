import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Bell, TrendingUp, MessageSquare, AlertTriangle, Search, Filter, Download, RefreshCw } from 'lucide-react';

const BrandTracker = () => {
  const [mentions, setMentions] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState('TechCorp');
  const [timeRange, setTimeRange] = useState('24h');
  const [filterSentiment, setFilterSentiment] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [isMonitoring, setIsMonitoring] = useState(true);

  const sources = ['Twitter', 'Reddit', 'LinkedIn', 'News', 'Blog', 'Forum', 'Instagram', 'Facebook'];
  const brands = ['TechCorp', 'InnovateLabs', 'FutureAI'];
  
  const generateMention = (brand) => {
    const sentiments = ['positive', 'negative', 'neutral'];
    const topics = [
      'Product Launch', 'Customer Service', 'Pricing', 'Features',
      'Competition', 'Innovation', 'Support', 'Quality', 'Marketing'
    ];
    
    const templates = {
      positive: [
        `Just tried ${brand}'s new product - absolutely love it! 🔥`,
        `${brand} customer service saved the day again! Highly recommend`,
        `Impressed with ${brand}'s latest update. Game changer!`,
        `${brand} keeps innovating. Best decision switching to them`,
        `Shout out to ${brand} for amazing quality and support`
      ],
      negative: [
        `Disappointed with ${brand}'s recent changes. Not happy 😞`,
        `${brand} pricing is getting ridiculous. Looking for alternatives`,
        `Had terrible experience with ${brand} support today`,
        `${brand} needs to fix their bugs ASAP. So frustrating!`,
        `Considering switching from ${brand}. Too many issues lately`
      ],
      neutral: [
        `${brand} announced new partnership today`,
        `Comparing ${brand} with competitors for our team`,
        `Anyone using ${brand}? Looking for honest reviews`,
        `${brand} released quarterly earnings report`,
        `Tutorial: Getting started with ${brand}'s platform`
      ]
    };

    const sentiment = sentiments[Math.floor(Math.random() * sentiments.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];
    const topic = topics[Math.floor(Math.random() * topics.length)];
    const messageList = templates[sentiment];
    const message = messageList[Math.floor(Math.random() * messageList.length)];
    
    const engagement = Math.floor(Math.random() * 1000) + 10;
    const reach = engagement * (Math.random() * 5 + 2);

    return {
      id: Date.now() + Math.random(),
      brand,
      message,
      sentiment,
      source,
      topic,
      timestamp: new Date(),
      engagement,
      reach: Math.floor(reach),
      author: `@user${Math.floor(Math.random() * 10000)}`
    };
  };

  useEffect(() => {
    const historicalMentions = [];
    const now = new Date();
    
    for (let i = 0; i < 100; i++) {
      const mention = generateMention(selectedBrand);
      mention.timestamp = new Date(now - Math.random() * 24 * 60 * 60 * 1000);
      historicalMentions.push(mention);
    }
    
    setMentions(historicalMentions.sort((a, b) => b.timestamp - a.timestamp));
  }, [selectedBrand]);

  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      const newMention = generateMention(selectedBrand);
      
      setMentions(prev => {
        const updated = [newMention, ...prev].slice(0, 200);
        
        const recentMentions = updated.filter(m => 
          new Date() - m.timestamp < 5 * 60 * 1000
        );
        
        if (recentMentions.length > 8) {
          setAlerts(prev => [{
            id: Date.now(),
            type: 'spike',
            message: `Conversation spike detected: ${recentMentions.length} mentions in 5 minutes`,
            timestamp: new Date()
          }, ...prev].slice(0, 10));
        }

        if (newMention.sentiment === 'negative' && newMention.engagement > 500) {
          setAlerts(prev => [{
            id: Date.now(),
            type: 'negative',
            message: `High-engagement negative mention on ${newMention.source}`,
            timestamp: new Date()
          }, ...prev].slice(0, 10));
        }

        return updated;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isMonitoring, selectedBrand]);

  const analytics = useMemo(() => {
    let filtered = mentions;

    const now = new Date();
    const timeRanges = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };
    
    filtered = filtered.filter(m => 
      now - m.timestamp < timeRanges[timeRange]
    );

    if (filterSentiment !== 'all') {
      filtered = filtered.filter(m => m.sentiment === filterSentiment);
    }

    if (filterSource !== 'all') {
      filtered = filtered.filter(m => m.source === filterSource);
    }

    if (searchTerm) {
      filtered = filtered.filter(m => 
        m.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    const sentimentCounts = filtered.reduce((acc, m) => {
      acc[m.sentiment] = (acc[m.sentiment] || 0) + 1;
      return acc;
    }, {});

    const sourceCounts = filtered.reduce((acc, m) => {
      acc[m.source] = (acc[m.source] || 0) + 1;
      return acc;
    }, {});

    const topicCounts = filtered.reduce((acc, m) => {
      acc[m.topic] = (acc[m.topic] || 0) + 1;
      return acc;
    }, {});

    const timelineData = [];
    const hours = timeRange === '1h' ? 12 : timeRange === '24h' ? 24 : 7;
    const interval = timeRange === '1h' ? 5 * 60 * 1000 : 
                     timeRange === '24h' ? 60 * 60 * 1000 : 
                     24 * 60 * 60 * 1000;

    for (let i = hours - 1; i >= 0; i--) {
      const start = now - (i + 1) * interval;
      const end = now - i * interval;
      
      const periodMentions = filtered.filter(m => 
        m.timestamp >= start && m.timestamp < end
      );

      const label = timeRange === '1h' ? `${i * 5}m ago` :
                    timeRange === '24h' ? `${i}h ago` :
                    `${i}d ago`;

      timelineData.push({
        time: label,
        total: periodMentions.length,
        positive: periodMentions.filter(m => m.sentiment === 'positive').length,
        negative: periodMentions.filter(m => m.sentiment === 'negative').length,
        neutral: periodMentions.filter(m => m.sentiment === 'neutral').length
      });
    }

    const totalMentions = filtered.length;
    const sentimentScore = totalMentions > 0 
      ? Math.round(((sentimentCounts.positive || 0) - (sentimentCounts.negative || 0)) / totalMentions * 100)
      : 0;

    const totalReach = filtered.reduce((sum, m) => sum + m.reach, 0);
    const totalEngagement = filtered.reduce((sum, m) => sum + m.engagement, 0);

    return {
      filtered,
      sentimentCounts,
      sourceCounts,
      topicCounts,
      timelineData,
      sentimentScore,
      totalReach,
      totalEngagement,
      totalMentions
    };
  }, [mentions, timeRange, filterSentiment, filterSource, searchTerm]);

  const sentimentColors = {
    positive: '#10b981',
    negative: '#ef4444',
    neutral: '#6b7280'
  };

  const getSentimentIcon = (sentiment) => {
    if (sentiment === 'positive') return '😊';
    if (sentiment === 'negative') return '😞';
    return '😐';
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatTime = (date) => {
    const diff = new Date() - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #0f172a, #1e3a8a, #0f172a)',
      color: 'white',
      padding: '24px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    maxWidth: {
      maxWidth: '1280px',
      margin: '0 auto'
    },
    header: {
      marginBottom: '32px'
    },
    title: {
      fontSize: '36px',
      fontWeight: 'bold',
      marginBottom: '8px',
      background: 'linear-gradient(to right, #60a5fa, #22d3ee)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text'
    },
    subtitle: {
      color: '#94a3b8',
      fontSize: '14px'
    },
    flexBetween: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '16px'
    },
    flexGap: {
      display: 'flex',
      gap: '12px'
    },
    button: {
      padding: '8px 16px',
      borderRadius: '8px',
      fontWeight: '500',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s'
    },
    buttonGreen: {
      backgroundColor: '#22c55e',
      color: 'white'
    },
    buttonGray: {
      backgroundColor: '#334155',
      color: 'white'
    },
    buttonBlue: {
      backgroundColor: '#2563eb',
      color: 'white'
    },
    select: {
      padding: '8px 16px',
      backgroundColor: '#1e293b',
      border: '1px solid #334155',
      borderRadius: '8px',
      color: 'white',
      fontSize: '14px',
      outline: 'none',
      cursor: 'pointer'
    },
    input: {
      width: '100%',
      padding: '8px 16px 8px 40px',
      backgroundColor: '#1e293b',
      border: '1px solid #334155',
      borderRadius: '8px',
      color: 'white',
      fontSize: '14px',
      outline: 'none'
    },
    inputWrapper: {
      position: 'relative',
      flex: '1',
      minWidth: '200px'
    },
    searchIcon: {
      position: 'absolute',
      left: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#94a3b8'
    },
    alert: {
      backgroundColor: 'rgba(249, 115, 22, 0.1)',
      border: '1px solid rgba(249, 115, 22, 0.3)',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '24px'
    },
    alertContent: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px'
    },
    alertTitle: {
      fontWeight: '600',
      color: '#fdba74',
      marginBottom: '8px'
    },
    alertText: {
      fontSize: '14px',
      color: '#cbd5e1',
      marginBottom: '4px'
    },
    grid4: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
      gap: '24px',
      marginBottom: '24px'
    },
    card: {
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      backdropFilter: 'blur(10px)',
      border: '1px solid #334155',
      borderRadius: '12px',
      padding: '24px'
    },
    cardTitle: {
      fontSize: '20px',
      fontWeight: '600',
      marginBottom: '16px'
    },
    metricLabel: {
      color: '#94a3b8',
      fontSize: '14px',
      marginBottom: '8px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    metricValue: {
      fontSize: '32px',
      fontWeight: 'bold'
    },
    metricSubtext: {
      fontSize: '12px',
      color: '#94a3b8',
      marginTop: '4px'
    },
    mention: {
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      border: '1px solid #334155',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '12px',
      transition: 'border-color 0.2s'
    },
    mentionHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px',
      flexWrap: 'wrap'
    },
    badge: {
      fontSize: '12px',
      backgroundColor: '#334155',
      padding: '4px 8px',
      borderRadius: '4px'
    },
    mentionText: {
      color: '#cbd5e1',
      marginBottom: '8px',
      lineHeight: '1.5'
    },
    mentionFooter: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      fontSize: '14px',
      color: '#94a3b8'
    },
    topicBar: {
      marginBottom: '12px'
    },
    topicHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: '14px',
      marginBottom: '4px'
    },
    progressBar: {
      height: '8px',
      backgroundColor: '#334155',
      borderRadius: '4px',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      background: 'linear-gradient(to right, #3b82f6, #22d3ee)',
      transition: 'width 0.3s'
    },
    scrollContainer: {
      maxHeight: '500px',
      overflowY: 'auto',
      paddingRight: '8px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        <div style={styles.header}>
          <div style={styles.flexBetween}>
            <div>
              <h1 style={styles.title}>Brand Reputation Tracker</h1>
              <p style={styles.subtitle}>Real-time monitoring & sentiment analysis</p>
            </div>
            <div style={styles.flexGap}>
              <button
                onClick={() => setIsMonitoring(!isMonitoring)}
                style={{...styles.button, ...(isMonitoring ? styles.buttonGreen : styles.buttonGray)}}
              >
                <RefreshCw size={16} style={isMonitoring ? {animation: 'spin 1s linear infinite'} : {}} />
                {isMonitoring ? 'Monitoring' : 'Paused'}
              </button>
              <button style={{...styles.button, ...styles.buttonBlue}}>
                <Download size={16} />
                Export
              </button>
            </div>
          </div>

          <div style={{display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '24px'}}>
            <select value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)} style={styles.select}>
              {brands.map(brand => <option key={brand} value={brand}>{brand}</option>)}
            </select>

            <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} style={styles.select}>
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>

            <select value={filterSentiment} onChange={(e) => setFilterSentiment(e.target.value)} style={styles.select}>
              <option value="all">All Sentiments</option>
              <option value="positive">Positive</option>
              <option value="negative">Negative</option>
              <option value="neutral">Neutral</option>
            </select>

            <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)} style={styles.select}>
              <option value="all">All Sources</option>
              {sources.map(source => <option key={source} value={source}>{source}</option>)}
            </select>

            <div style={styles.inputWrapper}>
              <Search size={16} style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search mentions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          {alerts.length > 0 && (
            <div style={styles.alert}>
              <div style={styles.alertContent}>
                <AlertTriangle size={20} color="#fdba74" style={{flexShrink: 0, marginTop: '2px'}} />
                <div style={{flex: 1}}>
                  <h3 style={styles.alertTitle}>Active Alerts</h3>
                  {alerts.slice(0, 3).map(alert => (
                    <div key={alert.id} style={styles.alertText}>
                      • {alert.message} <span style={{color: '#64748b'}}>({formatTime(alert.timestamp)})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={styles.grid4}>
          <div style={styles.card}>
            <div style={styles.metricLabel}>
              <span>Total Mentions</span>
              <MessageSquare size={20} color="#60a5fa" />
            </div>
            <div style={styles.metricValue}>{analytics.totalMentions}</div>
            <div style={styles.metricSubtext}>Across all sources</div>
          </div>

          <div style={styles.card}>
            <div style={styles.metricLabel}>
              <span>Sentiment Score</span>
              <TrendingUp size={20} color="#22c55e" />
            </div>
            <div style={{
              ...styles.metricValue,
              color: analytics.sentimentScore > 20 ? '#10b981' : 
                     analytics.sentimentScore < -20 ? '#ef4444' : '#6b7280'
            }}>
              {analytics.sentimentScore > 0 ? '+' : ''}{analytics.sentimentScore}
            </div>
            <div style={styles.metricSubtext}>Overall brand health</div>
          </div>

          <div style={styles.card}>
            <div style={styles.metricLabel}>
              <span>Total Reach</span>
              <TrendingUp size={20} color="#a855f7" />
            </div>
            <div style={styles.metricValue}>{formatNumber(analytics.totalReach)}</div>
            <div style={styles.metricSubtext}>Potential impressions</div>
          </div>

          <div style={styles.card}>
            <div style={styles.metricLabel}>
              <span>Engagement</span>
              <MessageSquare size={20} color="#22d3ee" />
            </div>
            <div style={styles.metricValue}>{formatNumber(analytics.totalEngagement)}</div>
            <div style={styles.metricSubtext}>Total interactions</div>
          </div>
        </div>

        <div style={styles.grid2}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Mention Timeline</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics.timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Legend />
                <Line type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={2} />
                <Line type="monotone" dataKey="neutral" stroke="#6b7280" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Sentiment Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Positive', value: analytics.sentimentCounts.positive || 0 },
                    { name: 'Negative', value: analytics.sentimentCounts.negative || 0 },
                    { name: 'Neutral', value: analytics.sentimentCounts.neutral || 0 }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill={sentimentColors.positive} />
                  <Cell fill={sentimentColors.negative} />
                  <Cell fill={sentimentColors.neutral} />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Source Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={Object.entries(analytics.sourceCounts).map(([source, count]) => ({
                source,
                count
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="source" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Top Topics</h3>
            <div>
              {Object.entries(analytics.topicCounts)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 6)
                .map(([topic, count]) => (
                  <div key={topic} style={styles.topicBar}>
                    <div style={styles.topicHeader}>
                      <span style={{color: '#cbd5e1'}}>{topic}</span>
                      <span style={{color: '#60a5fa', fontWeight: '600'}}>{count}</span>
                    </div>
                    <div style={styles.progressBar}>
                      <div 
                        style={{...styles.progressFill, width: `${(count / analytics.totalMentions * 100)}%`}}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Recent Mentions</h3>
          <div style={styles.scrollContainer}>
            {analytics.filtered.slice(0, 20).map(mention => (
              <div key={mention.id} style={styles.mention}>
                <div style={{display: 'flex', alignItems: 'flex-start', gap: '12px'}}>
                  <div style={{fontSize: '24px'}}>{getSentimentIcon(mention.sentiment)}</div>
                  <div style={{flex: 1}}>
                    <div style={styles.mentionHeader}>
                      <span style={{fontWeight: '600', color: '#cbd5e1'}}>{mention.author}</span>
                      <span style={{color: '#64748b'}}>•</span>
                      <span style={styles.badge}>{mention.source}</span>
                      <span style={styles.badge}>{mention.topic}</span>
                      <span style={{color: '#94a3b8', fontSize: '14px', marginLeft: 'auto'}}>{formatTime(mention.timestamp)}</span>
                    </div>
                    <p style={styles.mentionText}>{mention.message}</p>
                    <div style={styles.mentionFooter}>
                      <span>👁️ {formatNumber(mention.reach)} reach</span>
                      <span>💬 {mention.engagement} engagement</span>
                      <span 
                        style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '600',
                          backgroundColor: `${sentimentColors[mention.sentiment]}20`,
                          color: sentimentColors[mention.sentiment]
                        }}
                      >
                        {mention.sentiment}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <style>
          {`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            
            button:hover {
              opacity: 0.9;
              transform: translateY(-1px);
            }
            
            select:hover, input:hover {
              border-color: #2563eb;
            }
            
            select:focus, input:focus {
              border-color: #2563eb;
            }
            
            ${styles.scrollContainer}::-webkit-scrollbar {
              width: 8px;
            }
            
            ${styles.scrollContainer}::-webkit-scrollbar-track {
              background: #1e293b;
              border-radius: 4px;
            }
            
            ${styles.scrollContainer}::-webkit-scrollbar-thumb {
              background: #475569;
              border-radius: 4px;
            }
            
            ${styles.scrollContainer}::-webkit-scrollbar-thumb:hover {
              background: #64748b;
            }
            
            ${styles.mention}:hover {
              border-color: #475569;
            }
          `}
        </style>
      </div>
    </div>
  );
};

export default BrandTracker;