import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Users,
  Clock,
  UserCheck,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Plus,
  ArrowRight,
  MapPin,
  BarChart3,
  Activity,
  CircleDollarSign,
  CheckCircle2,
  AlertCircle,
  Ticket,
  WalletCards,
} from 'lucide-react';
import { useNavigate } from "react-router-dom";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

import '../../styles/admin/Dashboard.css';
import { getAdminDashboard } from '../../services/api';

const API_ORIGIN = 'http://127.0.0.1:8000';

const DEFAULT_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [period, setPeriod] = useState('30d');

  const [error, setError] = useState('');
  const navigate = useNavigate();

  // ============================================================
  // IMAGE URL
  // ============================================================

  const getEventImage = (event) => {
    const image =
      event?.image ||
      event?.banner_url ||
      event?.banner ||
      event?.image_url;

    if (!image) {
      return DEFAULT_EVENT_IMAGE;
    }

    if (
      image.startsWith('http://') ||
      image.startsWith('https://') ||
      image.startsWith('data:')
    ) {
      return image;
    }

    return `${API_ORIGIN}/${image.replace(/^\/+/, '')}`;
  };

  // ============================================================
  // FETCH DASHBOARD
  // ============================================================

  const fetchDashboard = async (showRefresh = false) => {
    try {
      setError('');

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const dashboardData = await getAdminDashboard(period);

      setData(dashboardData);
    } catch (err) {
      console.error('Error fetching dashboard:', err);

      setError(
        err?.message ||
          err?.response?.data?.detail ||
          'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial load + period changes
  useEffect(() => {
    fetchDashboard();
  }, [period]);

  // ============================================================
  // DATA
  // ============================================================

  const stats = data?.stats || {};

    const upcomingEvents =
    data?.upcoming_events || [];

    const registrationsByType =
    data?.registrations_by_type || [];

    const registrationTrend =
    data?.monthly_registrations || [];

    const revenueTrend =
    data?.monthly_revenue || [];

    const eventPerformance =
    data?.event_performance || [];

    const eventStatus =
    data?.events_by_status || [];

    const totalRegistrations =
    Number(stats.total_registrations || 0);

  // ============================================================
  // CHANGE INDICATOR
  // ============================================================

  const getChangeType = (value) => {
    if (!value) return 'neutral';

    const stringValue = String(value).toLowerCase();

    if (
      stringValue.includes('-') ||
      stringValue.includes('down')
    ) {
      return 'down';
    }

    if (
      stringValue.includes('+') ||
      stringValue.includes('up')
    ) {
      return 'up';
    }

    return 'neutral';
  };

  const ChangeIndicator = ({ value }) => {
    if (!value) {
      return (
        <span className="dashboard-change dashboard-change-neutral">
          No change
        </span>
      );
    }

    const type = getChangeType(value);

    if (type === 'down') {
      return (
        <span className="dashboard-change dashboard-change-down">
          <TrendingDown size={14} />
          {value}
        </span>
      );
    }

    if (type === 'up') {
      return (
        <span className="dashboard-change dashboard-change-up">
          <TrendingUp size={14} />
          {value}
        </span>
      );
    }

    return (
      <span className="dashboard-change dashboard-change-neutral">
        {value}
      </span>
    );
  };

  // ============================================================
  // PERIOD LABEL
  // ============================================================

  const periodLabel = useMemo(() => {
    const labels = {
      today: 'Today',
      '7d': 'Last 7 Days',
      '30d': 'Last 30 Days',
      '6m': 'Last 6 Months',
      year: 'This Year',
      all: 'All Time',
    };

    return labels[period] || 'Last 30 Days';
  }, [period]);

  // ============================================================
  // CHART TOOLTIP
  // ============================================================

  const RegistrationTooltip = ({
    active,
    payload,
    label,
    }) => {
    if (!active || !payload || !payload.length) {
        return null;
    }

    return (
        <div className="dashboard-tooltip">
        <strong>{label}</strong>

        <div className="dashboard-tooltip-row">
            <span>Registrations</span>

            <b>
            {Number(
                payload[0]?.value || 0
            ).toLocaleString('en-IN')}
            </b>
        </div>
        </div>
    );
    };

    const RevenueTooltip = ({
        active,
        payload,
        label,
        }) => {
        if (!active || !payload || !payload.length) {
            return null;
        }

        return (
            <div className="dashboard-tooltip">
            <strong>{label}</strong>

            <div className="dashboard-tooltip-row">
                <span>Revenue</span>

                <b>
                ₹
                {Number(
                    payload[0]?.value || 0
                ).toLocaleString('en-IN')}
                </b>
            </div>
            </div>
        );
    };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          <div className="dashboard-loading-spinner">
            <RefreshCw
              size={25}
              className="dashboard-spin"
            />
          </div>

          <h3>Loading dashboard</h3>

          <p>
            Fetching the latest event, registration and
            payment information...
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (!data) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">
          <div className="dashboard-error-icon">
            <AlertCircle size={27} />
          </div>

          <h3>Unable to load dashboard</h3>

          <p>
            {error ||
              'We could not retrieve the dashboard information from the server.'}
          </p>

          <button
            type="button"
            className="dashboard-primary-btn"
            onClick={() => fetchDashboard()}
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ============================================================
  // DASHBOARD
  // ============================================================

  return (
    <div className="dashboard-page">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="dashboard-header">
        <div>
          <div className="dashboard-eyebrow">
            <Activity size={16} />
            Admin Overview
          </div>

          <h1>Dashboard</h1>

          <p>
            Monitor your events, registrations and revenue
            from one place.
          </p>
        </div>

        <div className="dashboard-header-actions">

          <select
            value={period}
            onChange={(e) =>
              setPeriod(e.target.value)
            }
            className="dashboard-period-select"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="6m">Last 6 Months</option>
            <option value="year">This Year</option>
            <option value="all">All Time</option>
          </select>

          <button
            type="button"
            className="dashboard-refresh-btn"
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={
                refreshing
                  ? 'dashboard-spin'
                  : ''
              }
            />

            {refreshing
              ? 'Refreshing...'
              : 'Refresh'}
          </button>

          <button
            type="button"
            className="dashboard-primary-btn"
            onClick={() => navigate('/admin/events/create')}
          >
            <Plus size={18} />
            Create Event
          </button>

        </div>
      </div>

      {/* ======================================================
          MAIN STATS
      ====================================================== */}

      <div className="dashboard-stats-grid">

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-top">

            <div className="dashboard-stat-icon dashboard-icon-green">
              <Calendar size={23} />
            </div>

            <span className="dashboard-stat-label">
              Total Events
            </span>

          </div>

          <div className="dashboard-stat-value">
            {stats.total_events ?? 0}
          </div>

          <div className="dashboard-stat-bottom">
            <ChangeIndicator
              value={stats.events_change}
            />

            <span>
              vs previous period
            </span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-top">

            <div className="dashboard-stat-icon dashboard-icon-orange">
              <Users size={23} />
            </div>

            <span className="dashboard-stat-label">
              Participants
            </span>

          </div>

          <div className="dashboard-stat-value">
            {stats.total_participants ?? 0}
          </div>

          <div className="dashboard-stat-bottom">
            <ChangeIndicator
              value={stats.participants_change}
            />

            <span>
              vs previous period
            </span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-top">

            <div className="dashboard-stat-icon dashboard-icon-blue">
              <Clock size={23} />
            </div>

            <span className="dashboard-stat-label">
              Upcoming Events
            </span>

          </div>

          <div className="dashboard-stat-value">
            {stats.upcoming_events_count ?? 0}
          </div>

          <div className="dashboard-stat-bottom">
            <span className="dashboard-stat-info">
              <CheckCircle2 size={14} />
              {stats.upcoming_period ||
                'Upcoming'}
            </span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-top">

            <div className="dashboard-stat-icon dashboard-icon-purple">
              <UserCheck size={23} />
            </div>

            <span className="dashboard-stat-label">
              Registrations
            </span>

          </div>

          <div className="dashboard-stat-value">
            {stats.total_registrations ?? 0}
          </div>

          <div className="dashboard-stat-bottom">
            <ChangeIndicator
              value={stats.registrations_change}
            />

            <span>
              vs previous period
            </span>
          </div>
        </div>

      </div>

      {/* ======================================================
          SECONDARY METRICS
      ====================================================== */}

      <div className="dashboard-mini-grid">

        <div className="dashboard-mini-card">
          <div className="dashboard-mini-icon">
            <CircleDollarSign size={21} />
          </div>

          <div>
            <span>Total Revenue</span>

            <strong>
              ₹
              {Number(
                stats.total_revenue || 0
              ).toLocaleString('en-IN')}
            </strong>
          </div>
        </div>

        <div className="dashboard-mini-card">
          <div className="dashboard-mini-icon">
            <Ticket size={21} />
          </div>

          <div>
            <span>Avg. Registrations</span>

            <strong>
              {Number(
                stats.average_registrations || 0
              ).toLocaleString('en-IN')}
            </strong>
          </div>
        </div>

        <div className="dashboard-mini-card">
          <div className="dashboard-mini-icon">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Published Events</span>

            <strong>
              {stats.published_events ?? 0}
            </strong>
          </div>
        </div>

        <div className="dashboard-mini-card">
          <div className="dashboard-mini-icon">
            <WalletCards size={21} />
          </div>

          <div>
            <span>Paid Revenue</span>

            <strong>
              ₹
              {Number(
                stats.total_revenue || 0
              ).toLocaleString('en-IN')}
            </strong>
          </div>
        </div>

      </div>

      {/* ======================================================
          UPCOMING EVENTS + REGISTRATION BREAKDOWN
      ====================================================== */}

      <div className="dashboard-main-grid">

        <div className="dashboard-panel dashboard-events-panel">

          <div className="dashboard-panel-header">
            <div>
              <h2>Upcoming Events</h2>

              <p>
                Your next scheduled events
              </p>
            </div>

            <button
              type="button"
              className="dashboard-link-btn"
            >
              View All
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="dashboard-events-list">

            {upcomingEvents.length === 0 ? (
              <div className="dashboard-empty">
                <Calendar size={28} />

                <span>
                  No upcoming events found.
                </span>
              </div>
            ) : (
              upcomingEvents.map((event) => (
                <div
                  key={
                    event.id ||
                    event.event_id
                  }
                  className="dashboard-event-row"
                >

                  <div className="dashboard-event-left">

                    <img
                      src={getEventImage(event)}
                      alt={
                        event.title ||
                        'Event'
                      }
                      className="dashboard-event-image"
                      onError={(e) => {
                        if (
                          e.currentTarget.src !==
                          DEFAULT_EVENT_IMAGE
                        ) {
                          e.currentTarget.src =
                            DEFAULT_EVENT_IMAGE;
                        }
                      }}
                    />

                    <div className="dashboard-event-info">

                      <h3>
                        {event.title ||
                          'Untitled Event'}
                      </h3>

                      <div className="dashboard-event-meta">

                        <span>
                          <Clock size={14} />

                          {event.datetime ||
                            event.start_datetime ||
                            'Date not available'}
                        </span>

                        <span>
                          <MapPin size={14} />

                          {event.location ||
                            event.venue_name ||
                            event.address ||
                            'Online'}
                        </span>

                      </div>
                    </div>
                  </div>

                  <div className="dashboard-event-right">

                    <span
                      className={`dashboard-status ${
                        String(
                          event.status ||
                            'PUBLISHED'
                        )
                          .toLowerCase()
                          .replace(
                            /\s+/g,
                            '-'
                          )
                      }`}
                    >
                      {event.status ||
                        'PUBLISHED'}
                    </span>

                    <div className="dashboard-event-registration">
                      <UserCheck size={14} />

                      {event.registered_count ??
                        0}{' '}
                      registered
                    </div>

                  </div>

                </div>
              ))
            )}

          </div>
        </div>

        {/* REGISTRATION BREAKDOWN */}

        <div className="dashboard-panel">

          <div className="dashboard-panel-header">
            <div>
              <h2>
                Registration Breakdown
              </h2>

              <p>
                Registrations by event type
              </p>
            </div>

            <div className="dashboard-chart-icon">
              <BarChart3 size={19} />
            </div>
          </div>

          <div className="dashboard-donut-wrapper">

            <div
              className="dashboard-donut"
              style={{
                background:
                  registrationsByType.length
                    ? `conic-gradient(
                        ${registrationsByType
                          .map(
                            (
                              item,
                              index
                            ) => {
                              const colors = [
                                '#10b981',
                                '#f59e0b',
                                '#3b82f6',
                                '#8b5cf6',
                                '#ec4899',
                              ];

                              const start =
                                registrationsByType
                                  .slice(
                                    0,
                                    index
                                  )
                                  .reduce(
                                    (
                                      sum,
                                      current
                                    ) =>
                                      sum +
                                      Number(
                                        current.percentage ||
                                          0
                                      ),
                                    0
                                  );

                              const end =
                                start +
                                Number(
                                  item.percentage ||
                                    0
                                );

                              return `${item.color || colors[index % colors.length]} ${start}% ${end}%`;
                            }
                          )
                          .join(',')}
                      )`
                    : '#e2e8f0',
              }}
            >
              <div className="dashboard-donut-inner">

                <strong>
                  {totalRegistrations}
                </strong>

                <span>
                  Total
                </span>

              </div>
            </div>

          </div>

          <div className="dashboard-breakdown-list">

            {registrationsByType.map(
              (item, index) => (
                <div
                  key={index}
                  className="dashboard-breakdown-row"
                >

                  <div className="dashboard-breakdown-name">

                    <span
                      className="dashboard-breakdown-dot"
                      style={{
                        backgroundColor:
                          item.color ||
                          [
                            '#10b981',
                            '#f59e0b',
                            '#3b82f6',
                            '#8b5cf6',
                            '#ec4899',
                          ][
                            index % 5
                          ],
                      }}
                    />

                    <span>
                      {item.label}
                    </span>

                  </div>

                  <strong>
                    {item.percentage ?? 0}%
                  </strong>

                </div>
              )
            )}

          </div>

        </div>
      </div>

{/* ======================================================
    CHART 1 + CHART 2
====================================================== */}

<div className="dashboard-charts-grid">

  {/* ======================================================
      REGISTRATION TREND
  ====================================================== */}

  <div className="dashboard-panel dashboard-chart-panel">

    <div className="dashboard-chart-header">

      <div className="dashboard-chart-heading">

        <div className="dashboard-chart-title-row">
          <div className="dashboard-chart-title-icon registration">
            <UserCheck size={17} />
          </div>

          <div>
            <h2>Registration Trend</h2>

            <p>
              Registrations over {periodLabel.toLowerCase()}
            </p>
          </div>
        </div>

      </div>

      <div className="dashboard-chart-total">

        <span>Total</span>

        <strong>
          {totalRegistrations.toLocaleString('en-IN')}
        </strong>

      </div>

    </div>

    <div className="dashboard-chart-wrapper">

      {registrationTrend.length === 0 ? (

        <div className="dashboard-chart-empty">

          <div className="dashboard-chart-empty-icon">
            <BarChart3 size={24} />
          </div>

          <strong>No registration activity</strong>

          <span>
            There are no registrations for this period.
          </span>

        </div>

      ) : (

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <AreaChart
            data={registrationTrend}
            margin={{
              top: 12,
              right: 8,
              left: -12,
              bottom: 0,
            }}
          >

            <defs>

              <linearGradient
                id="registrationGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#10b981"
                  stopOpacity={0.28}
                />

                <stop
                  offset="100%"
                  stopColor="#10b981"
                  stopOpacity={0.02}
                />
              </linearGradient>

            </defs>

            <CartesianGrid
              strokeDasharray="4 5"
              vertical={false}
              stroke="#edf1f5"
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: '#94a3b8',
                fontSize: 11,
                fontWeight: 500,
              }}
              dy={10}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{
                fill: '#94a3b8',
                fontSize: 11,
                fontWeight: 500,
              }}
              width={38}
            />

            <Tooltip
              cursor={{
                stroke: '#cbd5e1',
                strokeDasharray: '4 4',
              }}
              content={<RegistrationTooltip />}
            />

            <Area
              type="monotone"
              dataKey="registrations"
              stroke="#10b981"
              strokeWidth={3}
              fill="url(#registrationGradient)"
              fillOpacity={1}
              activeDot={{
                r: 6,
                stroke: '#ffffff',
                strokeWidth: 3,
                fill: '#10b981',
              }}
              dot={{
                r: 3,
                stroke: '#ffffff',
                strokeWidth: 2,
                fill: '#10b981',
              }}
            />

          </AreaChart>

        </ResponsiveContainer>

      )}

    </div>

  </div>


  {/* ======================================================
      REVENUE TREND
  ====================================================== */}

  <div className="dashboard-panel dashboard-chart-panel">

    <div className="dashboard-chart-header">

      <div className="dashboard-chart-heading">

        <div className="dashboard-chart-title-row">

          <div className="dashboard-chart-title-icon revenue">
            <CircleDollarSign size={17} />
          </div>

          <div>

            <h2>Revenue Trend</h2>

            <p>
              Successful payment revenue over{' '}
              {periodLabel.toLowerCase()}
            </p>

          </div>

        </div>

      </div>

      <div className="dashboard-chart-total">

        <span>Revenue</span>

        <strong>
          ₹
          {Number(
            stats.total_revenue || 0
          ).toLocaleString('en-IN')}
        </strong>

      </div>

    </div>

    <div className="dashboard-chart-wrapper">

      {revenueTrend.length === 0 ? (

        <div className="dashboard-chart-empty">

          <div className="dashboard-chart-empty-icon revenue">
            <CircleDollarSign size={24} />
          </div>

          <strong>No revenue activity</strong>

          <span>
            No successful payments were recorded for this period.
          </span>

        </div>

      ) : (

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={revenueTrend}
            margin={{
              top: 12,
              right: 8,
              left: -8,
              bottom: 0,
            }}
            barCategoryGap="28%"
          >

            <defs>

              <linearGradient
                id="revenueGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#3b82f6"
                />

                <stop
                  offset="100%"
                  stopColor="#6366f1"
                />
              </linearGradient>

            </defs>

            <CartesianGrid
              strokeDasharray="4 5"
              vertical={false}
              stroke="#edf1f5"
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: '#94a3b8',
                fontSize: 11,
                fontWeight: 500,
              }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fill: '#94a3b8',
                fontSize: 11,
                fontWeight: 500,
              }}
              width={52}
              tickFormatter={(value) => {

                if (value >= 100000) {
                  return `₹${(value / 100000).toFixed(1)}L`;
                }

                if (value >= 1000) {
                  return `₹${(value / 1000).toFixed(1)}K`;
                }

                return `₹${value}`;

              }}
            />

            <Tooltip
              cursor={{
                fill: 'rgba(59, 130, 246, 0.05)',
              }}
              content={<RevenueTooltip />}
            />

            <Bar
              dataKey="revenue"
              name="Revenue"
              fill="url(#revenueGradient)"
              radius={[
                8,
                8,
                2,
                2
              ]}
              maxBarSize={46}
            />

          </BarChart>

        </ResponsiveContainer>

      )}

    </div>

  </div>

</div>

      {/* ======================================================
          EVENT PERFORMANCE + QUICK ACTIONS
      ====================================================== */}

      <div className="dashboard-lower-grid">

        <div className="dashboard-panel">

          <div className="dashboard-panel-header">
            <div>
              <h2>
                Event Performance
              </h2>

              <p>
                Registration performance by event
              </p>
            </div>

            <BarChart3
              size={20}
              className="dashboard-muted-icon"
            />
          </div>

          <div className="dashboard-performance">

            {eventPerformance.length === 0 ? (
              <div className="dashboard-empty-small">
                No event performance data.
              </div>
            ) : (
              eventPerformance
                .slice(0, 5)
                .map((event) => (
                  <div
                    key={
                      event.event_id ||
                      event.id
                    }
                    className="dashboard-performance-item"
                  >

                    <div className="dashboard-performance-header">

                      <span>
                        {event.title}
                      </span>

                      <strong>
                        {event.registered_count ??
                          0}
                        {event.capacity
                          ? ` / ${event.capacity}`
                          : ''}
                      </strong>

                    </div>

                    <div className="dashboard-progress">

                      <span
                        style={{
                          width: `${Math.min(
                            Number(event.utilization || 0),
                            100
                            )}%`,
                        }}
                      />

                    </div>

                  </div>
                ))
            )}

          </div>

        </div>

        {/* QUICK ACTIONS */}

        <div className="dashboard-panel">

          <div className="dashboard-panel-header">
            <div>
              <h2>
                Quick Actions
              </h2>

              <p>
                Manage your event platform
              </p>
            </div>
          </div>

          <div className="dashboard-actions-grid">

            <button
              type="button"
              className="dashboard-action-btn"
              onClick={() => navigate('/admin/events/create')}
            >
              <span className="dashboard-action-icon green">
                <Plus size={19} />
              </span>

              <span>
                <strong>
                  Create Event
                </strong>

                <small>
                  Add a new event
                </small>
              </span>

              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="dashboard-action-btn"
               onClick={() => navigate('/admin/events')}
            >
              <span className="dashboard-action-icon blue">
                <Calendar size={19} />
              </span>

              <span>
                <strong>
                  Manage Events
                </strong>

                <small>
                  View all your events
                </small>
              </span>

              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="dashboard-action-btn"
              onClick={() => navigate('/admin/participants')}
            >
              <span className="dashboard-action-icon purple">
                <Users size={19} />
              </span>

              <span>
                <strong>
                  Registrations
                </strong>

                <small>
                  Manage participants
                </small>
              </span>

              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="dashboard-action-btn"
            >
              <span className="dashboard-action-icon orange">
                <UserCheck size={19} />
              </span>

              <span>
                <strong>
                  Participants
                </strong>

                <small>
                  View attendees
                </small>
              </span>

              <ArrowRight size={16} />
            </button>

          </div>

        </div>

      </div>

      {/* ======================================================
          SYSTEM STATUS
      ====================================================== */}

      <div className="dashboard-system-status">

        <div className="dashboard-system-title">
          <Activity size={18} />
          <strong>
            System Overview
          </strong>
        </div>

        <div className="dashboard-system-items">

          <div className="dashboard-system-item">
            <span className="dashboard-system-dot online" />

            <span>
              API
            </span>

            <strong>
              Connected
            </strong>
          </div>

          <div className="dashboard-system-item">
            <span className="dashboard-system-dot online" />

            <span>
              Events
            </span>

            <strong>
              Operational
            </strong>
          </div>

          <div className="dashboard-system-item">
            <span className="dashboard-system-dot online" />

            <span>
              Registrations
            </span>

            <strong>
              Operational
            </strong>
          </div>

          <div className="dashboard-system-item">
            <span className="dashboard-system-dot online" />

            <span>
              Payments
            </span>

            <strong>
              Operational
            </strong>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;