/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 *
 */
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import './App.css';

function AppContent() {
    const [data, setData] = React.useState(null);
    const [loading, setLoading] = React.useState(false);
    const [currentPlaying, setCurrentPlaying] = React.useState(null);
    const [topProducts, setTopProducts] = React.useState(null);
    const [recommendations, setRecommendations] = React.useState(null);
    const [loadingTop, setLoadingTop] = React.useState(false);
    const [loadingRcmd, setLoadingRcmd] = React.useState(false);
    const [dataLoaded, setDataLoaded] = React.useState(false);

    const [favorites, setFavorites] = React.useState(new Set());
    const [selectedProduct, setSelectedProduct] = React.useState(null);
    const [compareList, setCompareList] = React.useState([]);

    const navigate = useNavigate();
    const location = useLocation();
    const currentPage = location.pathname === '/products' ? 'products' : 'home';

    // 移除自动触发的useEffect，改为手动触发
    React.useEffect(() => {
        // 只保留mock请求，不自动获取数据
        // mock app server error
        const xhr = new XMLHttpRequest();
        xhr.open('post', '/test');
        xhr.send();    
        // mock apisix error
        const apisix = new XMLHttpRequest();
        apisix.open('post', '/test-apisix-404');
        apisix.send();
    }, []);

    // 新增：获取首页数据的函数
    const fetchHomepageData = async () => {
        if (dataLoaded) return; // 如果已经加载过数据，直接返回
        
        setLoading(true);
        try {
            const response = await fetch("/homepage");
            const data = await response.json();
            setData(data);
            setDataLoaded(true);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    // 当路由变为产品管理时，触发数据获取
    React.useEffect(() => {
        if (currentPage === 'products') {
            fetchHomepageData();
        }
    }, [currentPage]);

    const fetchTopProducts = async () => {
        setLoadingTop(true);
        try {
            const response = await fetch('/songs/top');
            const topData = await response.json();
            setTopProducts(topData);
        } catch (error) {
            console.error('Error fetching top products:', error);
        } finally {
            setLoadingTop(false);
        }
    };

    const fetchRecommendations = async () => {
        setLoadingRcmd(true);
        try {
            const response = await fetch('/rcmd');
            const rcmdData = await response.json();
            setRecommendations(rcmdData);
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        } finally {
            setLoadingRcmd(false);
        }
    };

    const renderStarRating = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 0; i < fullStars; i++) {
            stars.push(<span key={i} className="star full">★</span>);
        }
        if (hasHalfStar) {
            stars.push(<span key="half" className="star half">★</span>);
        }
        for (let i = stars.length; i < 5; i++) {
            stars.push(<span key={i} className="star empty">☆</span>);
        }
        return stars;
    };

    const handlePlay = (product) => {
        setCurrentPlaying(currentPlaying?.id === product.id ? null : product);
    };

    const formatNumber = (num) => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    };

    const filterProducts = (products) => {
        if (!products) return [];
        return products;
    };

    const toggleFavorite = (productId) => {
        const newFavorites = new Set(favorites);
        if (newFavorites.has(productId)) {
            newFavorites.delete(productId);
        } else {
            newFavorites.add(productId);
        }
        setFavorites(newFavorites);
    };

    const toggleCompare = (product) => {
        const isInCompare = compareList.find(p => p.id === product.id);
        if (isInCompare) {
            setCompareList(compareList.filter(p => p.id !== product.id));
        } else if (compareList.length < 3) {
            setCompareList([...compareList, product]);
        }
    };

    const getProductStatus = (product, index) => {
        if (index === 0) return { label: '🔥 热门', class: 'hot' };
        if (product.liked > 10000) return { label: '⭐ 推荐', class: 'recommended' };
        if (product.rating && product.rating <= 2) return { label: '🛡️ 安全', class: 'safe' };
        return null;
    };

    const getRiskLevel = (rating) => {
        if (!rating) return '';
        if (rating <= 2) return '低风险';
        if (rating <= 4) return '中等风险';
        return '高风险';
    };

    const getRiskColor = (rating) => {
        if (!rating) return '#6c757d';
        if (rating <= 2) return '#28a745';
        if (rating <= 4) return '#ffc107';
        return '#dc3545';
    };

    // 处理导航点击
    const handleNavClick = (page, e) => {
        e.preventDefault();
        setCurrentPage(page);
        
        // 当点击产品管理时，触发数据获取
        if (page === 'products') {
            fetchHomepageData();
        }
    };

    // 修改loading判断逻辑
    if (loading && currentPage === 'products') {
        return (
            <div className="App">
                <div className="loading">
                    <div className="music-loader">
                        <div className="music-note">♪</div>
                        <div className="music-note">♫</div>
                        <div className="music-note">♪</div>
                    </div>
                    <p>Loading your products...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="App">
            {/* Navigation Header */}
            <nav className="navbar">
                <div className="nav-brand">
                    <span className="logo">🏦</span>
                    <span className="brand-name">银行信贷产品管理系统</span>
                </div>
                <div className="nav-links nav-links-center">
                    <Link 
                        to="/" 
                        className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
                    >
                        首页
                    </Link>
                    <Link 
                        to="/products" 
                        className={`nav-link ${currentPage === 'products' ? 'active' : ''}`}
                    >
                        产品管理
                    </Link>
                </div>
            </nav>

            <Routes>
                <Route path="/" element={
                    <footer className="features-footer">
                        {/* 首页技术特性内容 */}
                        <div className="features-container">
                            <h3 className="features-title">🏦 银行信贷产品管理系统技术特性</h3>
                            <p className="features-subtitle">基于 SkyWalking 分布式追踪技术的智能银行业务管理平台</p>
                            <div className="features-grid">
                                <div className="feature-card">
                                    <span className="feature-icon">🔍</span>
                                    <h4>业务链路追踪</h4>
                                    <p>跨信贷业务微服务的完整请求链路追踪，快速定位产品申请流程中的性能瓶颈。</p>
                                    <div className="tech-badge">Java Agent</div>
                                    <div className="tech-badge">Go Agent</div>
                                    <div className="tech-badge">Python Agent</div>
                                    <div className="tech-badge">Node.js Agent</div>
                                    <div className="feature-stats">
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">4</span>
                                            <span className="feature-stat-label">微服务</span>
                                        </div>
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">100%</span>
                                            <span className="feature-stat-label">链路覆盖</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="feature-card">
                                    <span className="feature-icon">📊</span>
                                    <h4>业务性能监控</h4>
                                    <p>实时监控信贷产品申请性能，包括审批响应时间、申请吞吐量、风险评估准确率等。</p>
                                    <div className="tech-badge">Micrometer</div>
                                    <div className="tech-badge">Prometheus</div>
                                    <div className="tech-badge">OpenTelemetry</div>
                                    <div className="feature-stats">
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">5</span>
                                            <span className="feature-stat-label">核心指标</span>
                                        </div>
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">1s</span>
                                            <span className="feature-stat-label">刷新频率</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="feature-card">
                                    <span className="feature-icon">🌐</span>
                                    <h4>业务服务拓扑</h4>
                                    <p>自动发现信贷业务服务依赖关系，清晰展示产品管理、风险评估、推荐系统架构。</p>
                                    <div className="tech-badge">Spring Cloud Gateway</div>
                                    <div className="tech-badge">Service Mesh</div>
                                    <div className="tech-badge">Istio</div>
                                    <div className="feature-stats">
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">6</span>
                                            <span className="feature-stat-label">服务节点</span>
                                        </div>
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">Auto</span>
                                            <span className="feature-stat-label">发现模式</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="feature-card">
                                    <span className="feature-icon">🔔</span>
                                    <h4>风险智能告警</h4>
                                    <p>基于机器学习的信贷风险异常检测和智能告警，提前发现潜在业务风险。</p>
                                    <div className="tech-badge">BanyanDB</div>
                                    <div className="tech-badge">Elasticsearch</div>
                                    <div className="tech-badge">Grafana</div>
                                    <div className="tech-badge">Alertmanager</div>
                                    <div className="feature-stats">
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">24/7</span>
                                            <span className="feature-stat-label">监控时间</span>
                                        </div>
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">AI</span>
                                            <span className="feature-stat-label">异常检测</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="feature-card">
                                    <span className="feature-icon">🛡️</span>
                                    <h4>安全合规管控</h4>
                                    <p>全面的信贷业务安全防护体系，包括数据加密、访问控制、审计日志等合规要求。</p>
                                    <div className="tech-badge">OAuth 2.0</div>
                                    <div className="tech-badge">JWT Token</div>
                                    <div className="tech-badge">AES-256</div>
                                    <div className="tech-badge">RBAC</div>
                                    <div className="feature-stats">
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">99.9%</span>
                                            <span className="feature-stat-label">安全等级</span>
                                        </div>
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">ISO27001</span>
                                            <span className="feature-stat-label">合规认证</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="feature-card">
                                    <span className="feature-icon">⚡</span>
                                    <h4>高可用架构</h4>
                                    <p>分布式高可用架构设计，支持多地域部署、自动故障转移、弹性扩缩容等企业级特性。</p>
                                    <div className="tech-badge">Kubernetes</div>
                                    <div className="tech-badge">Docker</div>
                                    <div className="tech-badge">Redis Cluster</div>
                                    <div className="tech-badge">MySQL HA</div>
                                    <div className="feature-stats">
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">99.99%</span>
                                            <span className="feature-stat-label">可用性</span>
                                        </div>
                                        <div className="feature-stat">
                                            <span className="feature-stat-number">3</span>
                                            <span className="feature-stat-label">数据中心</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </footer>
                } />

                <Route path="/products" element={
                    loading ? (
                        <div className="loading">
                            <div className="music-loader">
                                <div className="music-note">♪</div>
                                <div className="music-note">♫</div>
                                <div className="music-note">♪</div>
                            </div>
                            <p>Loading your products...</p>
                        </div>
                    ) : (
                        <>
                            {/* Hero Section */}
                            <section className="hero">
                                <div className="hero-content">
                                    <h1 className="hero-title">银行信贷产品管理平台</h1>
                                    <p className="hero-subtitle">基于 SkyWalking 分布式追踪技术的智能产品管理系统</p>
                                    <div className="hero-stats">
                                        <div className="stat">
                                            <span className="stat-number">{data?.top?.length || 0}</span>
                                            <span className="stat-label">热门产品</span>
                                        </div>
                                        <div className="stat">
                                            <span className="stat-number">{data?.rcmd?.length || 0}</span>
                                            <span className="stat-label">推荐产品</span>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Compare Controls */}
                            {compareList.length > 0 && (
                                <div className="filter-controls">
                                    <div className="compare-info">
                                        <span>已选择 {compareList.length} 个产品进行比较</span>
                                        <button className="compare-btn" onClick={() => setSelectedProduct('compare')}>比较产品</button>
                                        <button className="clear-compare-btn" onClick={() => setCompareList([])}>清空</button>
                                    </div>
                                </div>
                            )}

                            <main className="main-content">
                                {/* Hot Products Row */}
                                <div className="product-row">
                                    <div className="row-header">
                                        <h2 className="row-title">🔥 热门信贷产品</h2>
                                        <button className="see-all-btn enhanced" onClick={fetchTopProducts} disabled={loadingTop}>
                                            {loadingTop ? (
                                                <>
                                                    <span className="loading-spinner"></span>
                                                    加载中...
                                                </>
                                            ) : '查看全部'}
                                        </button>
                                    </div>
                                    <div className="products-horizontal-list">
                                        {loadingTop && !topProducts ? (
                                            // Skeleton loading
                                            Array.from({length: 4}).map((_, index) => (
                                                <div key={index} className="product-item skeleton">
                                                    <div className="skeleton-rank"></div>
                                                    <div className="skeleton-cover"></div>
                                                    <div className="skeleton-details">
                                                        <div className="skeleton-title"></div>
                                                        <div className="skeleton-category"></div>
                                                        <div className="skeleton-type"></div>
                                                    </div>
                                                    <div className="skeleton-stats"></div>
                                                </div>
                                            ))
                                        ) : (topProducts || data?.top)?.length > 0 ? (
                                            filterProducts(topProducts || data.top).map((product, index) => {
                                                const status = getProductStatus(product, index);
                                                return (
                                                    <div key={product.id} className={`product-item enhanced ${currentPlaying?.id === product.id ? 'active' : ''} ${compareList.find(p => p.id === product.id) ? 'comparing' : ''}`}>
                                                        <div className="product-rank">#{index + 1}</div>
                                                        {status && <div className={`product-status ${status.class}`}>{status.label}</div>}
                                                        <div className="product-cover">
                                                            <div className="cover-placeholder">
                                                                <span className="product-icon">💰</span>
                                                            </div>
                                                            <button 
                                                                className="view-btn"
                                                                onClick={() => handlePlay(product)}
                                                            >
                                                                {currentPlaying?.id === product.id ? '📋' : '👁️'}
                                                            </button>
                                                        </div>
                                                        <div className="product-details">
                                                            <h3 className="product-title">{product.name}</h3>
                                                            <p className="product-category">{product.artist}</p>
                                                            <span className="product-type">{product.genre}</span>
                                                        </div>
                                                        <div className="product-stats">
                                                            <div className="applications">
                                                                <span className="app-icon">📊</span>
                                                                <span className="app-count">{formatNumber(product.liked)} 申请</span>
                                                            </div>
                                                        </div>
                                                        <div className="product-actions">
                                                            <button 
                                                                className={`favorite-btn ${favorites.has(product.id) ? 'favorited' : ''}`}
                                                                onClick={(e) => {e.stopPropagation(); toggleFavorite(product.id);}}
                                                                title="收藏"
                                                            >
                                                                {favorites.has(product.id) ? '❤️' : '🤍'}
                                                            </button>
                                                            <button 
                                                                className={`compare-btn ${compareList.find(p => p.id === product.id) ? 'comparing' : ''}`}
                                                                onClick={(e) => {e.stopPropagation(); toggleCompare(product);}}
                                                                disabled={!compareList.find(p => p.id === product.id) && compareList.length >= 3}
                                                                title="比较"
                                                            >
                                                                📊
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="no-data-message">
                                                <div className="no-data-icon">📋</div>
                                                <p>暂无热门产品数据</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Recommendations Row */}
                                <div className="product-row">
                                    <div className="row-header">
                                        <h2 className="row-title">🎯 推荐信贷产品</h2>
                                        <button className="see-all-btn enhanced" onClick={fetchRecommendations} disabled={loadingRcmd}>
                                            {loadingRcmd ? (
                                                <>
                                                    <span className="loading-spinner"></span>
                                                    加载中...
                                                </>
                                            ) : '查看全部'}
                                        </button>
                                    </div>
                                    <div className="recommendations-horizontal-list">
                                        {loadingRcmd && !recommendations ? (
                                            // Skeleton loading
                                            Array.from({length: 4}).map((_, index) => (
                                                <div key={index} className="recommendation-card skeleton">
                                                    <div className="skeleton-cover"></div>
                                                    <div className="skeleton-info">
                                                        <div className="skeleton-title"></div>
                                                        <div className="skeleton-category"></div>
                                                        <div className="skeleton-meta"></div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (recommendations || data?.rcmd)?.length > 0 ? (
                                            filterProducts(recommendations || data.rcmd).map((product) => {
                                                const status = getProductStatus(product, 0);
                                                return (
                                                    <div key={product.id} className={`recommendation-card enhanced ${compareList.find(p => p.id === product.id) ? 'comparing' : ''}`}>
                                                        {status && <div className={`product-status ${status.class}`}>{status.label}</div>}
                                                        <div className="card-cover">
                                                            <div className="cover-image">
                                                                <span className="product-icon">💳</span>
                                                            </div>
                                                            <button 
                                                                className="card-view-btn"
                                                                onClick={() => handlePlay(product)}
                                                            >
                                                                {currentPlaying?.id === product.id ? '📋' : '👁️'}
                                                            </button>
                                                        </div>
                                                        <div className="card-info">
                                                            <h4 className="card-title">{product.name}</h4>
                                                            <p className="card-category">{product.artist}</p>
                                                            <div className="card-meta">
                                                                <div className="risk-rating">
                                                                    <div className="stars">
                                                                        {product.rating && renderStarRating(product.rating)}
                                                                    </div>
                                                                    {product.rating && (
                                                                        <span className="rating-text" style={{color: getRiskColor(product.rating)}}>
                                                                            {getRiskLevel(product.rating)}: {product.rating}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="card-applications">
                                                                    <span className="app-icon-small">📊</span>
                                                                    <span>{formatNumber(product.liked)} 申请</span>
                                                                </div>
                                                            </div>
                                                            <span className="card-type">{product.genre}</span>
                                                            <div className="card-actions">
                                                                <button 
                                                                    className={`favorite-btn ${favorites.has(product.id) ? 'favorited' : ''}`}
                                                                    onClick={(e) => {e.stopPropagation(); toggleFavorite(product.id);}}
                                                                    title="收藏"
                                                                >
                                                                    {favorites.has(product.id) ? '❤️' : '🤍'}
                                                                </button>
                                                                <button 
                                                                    className={`compare-btn ${compareList.find(p => p.id === product.id) ? 'comparing' : ''}`}
                                                                    onClick={(e) => {e.stopPropagation(); toggleCompare(product);}}
                                                                    disabled={!compareList.find(p => p.id === product.id) && compareList.length >= 3}
                                                                    title="比较"
                                                                >
                                                                    📊
                                                                </button>
                                                                <button 
                                                                    className="detail-btn"
                                                                    onClick={(e) => {e.stopPropagation(); setSelectedProduct(product);}}
                                                                    title="详情"
                                                                >
                                                                    👁️
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="no-data-message">
                                                <div className="no-data-icon">🎯</div>
                                                <p>暂无推荐产品数据</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </main>
                        </>
                    )
                } />
            </Routes>

            {/* Current Product Bar */}
            {currentPlaying && (
                <div className="current-product-bar">
                    <div className="current-product-info">
                        <div className="current-product-cover">
                            <span className="current-icon">💰</span>
                        </div>
                        <div className="current-product-details">
                            <span className="current-product-title">{currentPlaying.name}</span>
                            <span className="current-product-category">{currentPlaying.artist}</span>
                        </div>
                    </div>
                    <div className="current-product-controls">
                        <button className="control-btn">⬅️</button>
                        <button className="control-btn main" onClick={() => setCurrentPlaying(null)}>❌</button>
                        <button className="control-btn">➡️</button>
                    </div>
                    <div className="current-product-actions">
                        <button className="action-btn">📋</button>
                        <div className="action-menu"></div>
                    </div>
                </div>
            )}
        </div>
    );
}

function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}

export default App;