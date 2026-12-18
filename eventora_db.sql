--
-- PostgreSQL database dump
--

\restrict n1IyS0KicTQhbqbhEr1EzTEKzLhROibkW8H16dXFfoQeXsfbBTD75csnlyV1nJ5

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-12-18 12:16:56

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 247 (class 1259 OID 17843)
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_logs (
    log_id bigint NOT NULL,
    user_id bigint NOT NULL,
    event_id bigint,
    action character varying(50) NOT NULL,
    entity_type character varying(50) NOT NULL,
    entity_id bigint,
    description text,
    ip_address inet,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    request_metadata jsonb,
    duration_ms integer
);


ALTER TABLE public.activity_logs OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 17842)
-- Name: activity_logs_log_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_logs_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activity_logs_log_id_seq OWNER TO postgres;

--
-- TOC entry 5460 (class 0 OID 0)
-- Dependencies: 246
-- Name: activity_logs_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_logs_log_id_seq OWNED BY public.activity_logs.log_id;


--
-- TOC entry 235 (class 1259 OID 17647)
-- Name: attendance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance (
    attendance_id bigint NOT NULL,
    ticket_id bigint NOT NULL,
    event_id bigint NOT NULL,
    participant_id bigint NOT NULL,
    checked_in_by bigint NOT NULL,
    checked_in_at timestamp with time zone DEFAULT now() NOT NULL,
    status character varying(20) DEFAULT 'CHECKED_IN'::character varying NOT NULL,
    CONSTRAINT chk_attendance_status CHECK (((status)::text = ANY ((ARRAY['CHECKED_IN'::character varying, 'CHECKED_OUT'::character varying])::text[])))
);


ALTER TABLE public.attendance OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 17646)
-- Name: attendance_attendance_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attendance_attendance_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.attendance_attendance_id_seq OWNER TO postgres;

--
-- TOC entry 5461 (class 0 OID 0)
-- Dependencies: 234
-- Name: attendance_attendance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attendance_attendance_id_seq OWNED BY public.attendance.attendance_id;


--
-- TOC entry 222 (class 1259 OID 17444)
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    category_id bigint NOT NULL,
    name character varying(80) NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 17443)
-- Name: categories_category_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categories_category_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categories_category_id_seq OWNER TO postgres;

--
-- TOC entry 5462 (class 0 OID 0)
-- Dependencies: 221
-- Name: categories_category_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categories_category_id_seq OWNED BY public.categories.category_id;


--
-- TOC entry 267 (class 1259 OID 18149)
-- Name: contact_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.contact_messages (
    contact_message_id bigint NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    subject character varying(200) NOT NULL,
    message text NOT NULL,
    status character varying(20) DEFAULT 'NEW'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.contact_messages OWNER TO postgres;

--
-- TOC entry 266 (class 1259 OID 18148)
-- Name: contact_messages_contact_message_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.contact_messages_contact_message_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.contact_messages_contact_message_id_seq OWNER TO postgres;

--
-- TOC entry 5463 (class 0 OID 0)
-- Dependencies: 266
-- Name: contact_messages_contact_message_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.contact_messages_contact_message_id_seq OWNED BY public.contact_messages.contact_message_id;


--
-- TOC entry 245 (class 1259 OID 17817)
-- Name: event_announcements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_announcements (
    announcement_id bigint NOT NULL,
    event_id bigint NOT NULL,
    organizer_id bigint NOT NULL,
    title character varying(150) NOT NULL,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.event_announcements OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 17816)
-- Name: event_announcements_announcement_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_announcements_announcement_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_announcements_announcement_id_seq OWNER TO postgres;

--
-- TOC entry 5464 (class 0 OID 0)
-- Dependencies: 244
-- Name: event_announcements_announcement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_announcements_announcement_id_seq OWNED BY public.event_announcements.announcement_id;


--
-- TOC entry 263 (class 1259 OID 18088)
-- Name: event_attendance_cutoffs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_attendance_cutoffs (
    event_id bigint NOT NULL,
    check_in_closes_at timestamp with time zone NOT NULL,
    check_in_opens_at timestamp with time zone
);


ALTER TABLE public.event_attendance_cutoffs OWNER TO postgres;

--
-- TOC entry 260 (class 1259 OID 18054)
-- Name: event_attendance_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_attendance_settings (
    event_id bigint NOT NULL,
    enabled boolean DEFAULT false NOT NULL
);


ALTER TABLE public.event_attendance_settings OWNER TO postgres;

--
-- TOC entry 262 (class 1259 OID 18068)
-- Name: event_check_in_codes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_check_in_codes (
    code_id bigint NOT NULL,
    event_id bigint NOT NULL,
    token character varying(64) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.event_check_in_codes OWNER TO postgres;

--
-- TOC entry 261 (class 1259 OID 18067)
-- Name: event_check_in_codes_code_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_check_in_codes_code_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_check_in_codes_code_id_seq OWNER TO postgres;

--
-- TOC entry 5465 (class 0 OID 0)
-- Dependencies: 261
-- Name: event_check_in_codes_code_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_check_in_codes_code_id_seq OWNED BY public.event_check_in_codes.code_id;


--
-- TOC entry 249 (class 1259 OID 17868)
-- Name: event_custom_fields; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_custom_fields (
    field_id bigint NOT NULL,
    event_id bigint NOT NULL,
    field_name character varying(100) NOT NULL,
    field_type character varying(20) NOT NULL,
    is_required boolean DEFAULT false NOT NULL,
    display_order integer DEFAULT 1 NOT NULL,
    options jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_custom_fields_display_order CHECK ((display_order > 0)),
    CONSTRAINT chk_custom_fields_type CHECK (((field_type)::text = ANY ((ARRAY['TEXT'::character varying, 'NUMBER'::character varying, 'SELECT'::character varying, 'TEXTAREA'::character varying, 'DATE'::character varying, 'EMAIL'::character varying, 'PHONE'::character varying, 'CHECKBOX'::character varying, 'RADIO'::character varying])::text[])))
);


ALTER TABLE public.event_custom_fields OWNER TO postgres;

--
-- TOC entry 248 (class 1259 OID 17867)
-- Name: event_custom_fields_field_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_custom_fields_field_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_custom_fields_field_id_seq OWNER TO postgres;

--
-- TOC entry 5466 (class 0 OID 0)
-- Dependencies: 248
-- Name: event_custom_fields_field_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_custom_fields_field_id_seq OWNED BY public.event_custom_fields.field_id;


--
-- TOC entry 253 (class 1259 OID 17939)
-- Name: event_food_menu; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_food_menu (
    menu_id integer NOT NULL,
    event_id integer NOT NULL,
    item_name character varying(150) NOT NULL,
    food_category character varying(50),
    description text,
    is_vegetarian boolean DEFAULT true,
    price numeric(10,2)
);


ALTER TABLE public.event_food_menu OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 17938)
-- Name: event_food_menu_menu_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_food_menu_menu_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_food_menu_menu_id_seq OWNER TO postgres;

--
-- TOC entry 5467 (class 0 OID 0)
-- Dependencies: 252
-- Name: event_food_menu_menu_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_food_menu_menu_id_seq OWNED BY public.event_food_menu.menu_id;


--
-- TOC entry 226 (class 1259 OID 17508)
-- Name: event_images; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_images (
    image_id bigint NOT NULL,
    event_id bigint NOT NULL,
    image_url text NOT NULL,
    display_order integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_event_images_display_order CHECK ((display_order > 0))
);


ALTER TABLE public.event_images OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 17507)
-- Name: event_images_image_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_images_image_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_images_image_id_seq OWNER TO postgres;

--
-- TOC entry 5468 (class 0 OID 0)
-- Dependencies: 225
-- Name: event_images_image_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_images_image_id_seq OWNED BY public.event_images.image_id;


--
-- TOC entry 255 (class 1259 OID 17957)
-- Name: event_sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_sessions (
    session_id bigint NOT NULL,
    event_id bigint NOT NULL,
    session_name character varying(150) NOT NULL,
    description text,
    start_datetime timestamp with time zone NOT NULL,
    end_datetime timestamp with time zone NOT NULL,
    display_order integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_event_sessions_datetime CHECK ((end_datetime > start_datetime)),
    CONSTRAINT chk_event_sessions_display_order CHECK ((display_order > 0)),
    CONSTRAINT chk_event_sessions_name CHECK ((length(TRIM(BOTH FROM session_name)) > 0))
);


ALTER TABLE public.event_sessions OWNER TO postgres;

--
-- TOC entry 254 (class 1259 OID 17956)
-- Name: event_sessions_session_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_sessions_session_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_sessions_session_id_seq OWNER TO postgres;

--
-- TOC entry 5469 (class 0 OID 0)
-- Dependencies: 254
-- Name: event_sessions_session_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_sessions_session_id_seq OWNED BY public.event_sessions.session_id;


--
-- TOC entry 258 (class 1259 OID 18003)
-- Name: event_speakers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_speakers (
    event_id bigint NOT NULL,
    speaker_id bigint NOT NULL,
    speaker_role character varying(30) DEFAULT 'SPEAKER'::character varying NOT NULL,
    display_order integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_event_speakers_display_order CHECK ((display_order > 0)),
    CONSTRAINT chk_event_speakers_role CHECK (((speaker_role)::text = ANY ((ARRAY['SPEAKER'::character varying, 'HOST'::character varying, 'MENTOR'::character varying, 'JUDGE'::character varying, 'PANELIST'::character varying, 'GUEST'::character varying])::text[])))
);


ALTER TABLE public.event_speakers OWNER TO postgres;

--
-- TOC entry 265 (class 1259 OID 18101)
-- Name: event_views; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_views (
    view_id bigint NOT NULL,
    event_id bigint NOT NULL,
    user_id bigint NOT NULL,
    view_count integer DEFAULT 1 NOT NULL,
    reminder_6h_sent boolean DEFAULT false NOT NULL,
    reminder_1h_sent boolean DEFAULT false NOT NULL,
    last_viewed_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.event_views OWNER TO postgres;

--
-- TOC entry 264 (class 1259 OID 18100)
-- Name: event_views_view_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_views_view_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_views_view_id_seq OWNER TO postgres;

--
-- TOC entry 5470 (class 0 OID 0)
-- Dependencies: 264
-- Name: event_views_view_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_views_view_id_seq OWNED BY public.event_views.view_id;


--
-- TOC entry 224 (class 1259 OID 17461)
-- Name: events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.events (
    event_id bigint NOT NULL,
    organizer_id bigint NOT NULL,
    category_id bigint NOT NULL,
    title character varying(200) NOT NULL,
    description text NOT NULL,
    event_type character varying(50) NOT NULL,
    banner_url text,
    start_datetime timestamp with time zone NOT NULL,
    end_datetime timestamp with time zone NOT NULL,
    venue_name character varying(150),
    address text,
    latitude numeric(9,6),
    longitude numeric(9,6),
    capacity integer NOT NULL,
    registration_deadline timestamp with time zone NOT NULL,
    price numeric(10,2) DEFAULT 0 NOT NULL,
    currency character(3) DEFAULT 'INR'::bpchar NOT NULL,
    is_paid boolean DEFAULT false NOT NULL,
    status character varying(30) DEFAULT 'DRAFT'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    attendance_enabled boolean,
    CONSTRAINT chk_events_capacity CHECK ((capacity > 0)),
    CONSTRAINT chk_events_datetime CHECK ((end_datetime > start_datetime)),
    CONSTRAINT chk_events_paid CHECK ((((is_paid = false) AND (price = (0)::numeric)) OR ((is_paid = true) AND (price > (0)::numeric)))),
    CONSTRAINT chk_events_price CHECK ((price >= (0)::numeric)),
    CONSTRAINT chk_events_registration_deadline CHECK ((registration_deadline <= start_datetime)),
    CONSTRAINT chk_events_status CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'PUBLISHED'::character varying, 'REGISTRATION_OPEN'::character varying, 'REGISTRATION_CLOSED'::character varying, 'ONGOING'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[])))
);


ALTER TABLE public.events OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 17460)
-- Name: events_event_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.events_event_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.events_event_id_seq OWNER TO postgres;

--
-- TOC entry 5471 (class 0 OID 0)
-- Dependencies: 223
-- Name: events_event_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.events_event_id_seq OWNED BY public.events.event_id;


--
-- TOC entry 243 (class 1259 OID 17787)
-- Name: feedback; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.feedback (
    feedback_id bigint NOT NULL,
    event_id bigint NOT NULL,
    participant_id bigint NOT NULL,
    rating smallint NOT NULL,
    review text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_feedback_rating CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.feedback OWNER TO postgres;

--
-- TOC entry 242 (class 1259 OID 17786)
-- Name: feedback_feedback_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.feedback_feedback_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.feedback_feedback_id_seq OWNER TO postgres;

--
-- TOC entry 5472 (class 0 OID 0)
-- Dependencies: 242
-- Name: feedback_feedback_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.feedback_feedback_id_seq OWNED BY public.feedback.feedback_id;


--
-- TOC entry 241 (class 1259 OID 17759)
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    notification_id bigint NOT NULL,
    user_id bigint NOT NULL,
    event_id bigint,
    title character varying(150) NOT NULL,
    message text NOT NULL,
    notification_type character varying(40) NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- TOC entry 240 (class 1259 OID 17758)
-- Name: notifications_notification_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_notification_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_notification_id_seq OWNER TO postgres;

--
-- TOC entry 5473 (class 0 OID 0)
-- Dependencies: 240
-- Name: notifications_notification_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_notification_id_seq OWNED BY public.notifications.notification_id;


--
-- TOC entry 237 (class 1259 OID 17686)
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    payment_id bigint NOT NULL,
    registration_id bigint NOT NULL,
    participant_id bigint NOT NULL,
    event_id bigint NOT NULL,
    payment_reference character varying(100) NOT NULL,
    gateway_transaction_id character varying(150),
    amount numeric(10,2) NOT NULL,
    currency character(3) DEFAULT 'INR'::bpchar NOT NULL,
    payment_method character varying(30),
    status character varying(20) DEFAULT 'INITIATED'::character varying NOT NULL,
    paid_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_payments_amount CHECK ((amount > (0)::numeric)),
    CONSTRAINT chk_payments_method CHECK (((payment_method IS NULL) OR ((payment_method)::text = ANY ((ARRAY['UPI'::character varying, 'CARD'::character varying, 'NET_BANKING'::character varying, 'WALLET'::character varying])::text[])))),
    CONSTRAINT chk_payments_status CHECK (((status)::text = ANY ((ARRAY['INITIATED'::character varying, 'PENDING'::character varying, 'SUCCESS'::character varying, 'FAILED'::character varying, 'REFUNDED'::character varying])::text[])))
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 17685)
-- Name: payments_payment_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payments_payment_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payments_payment_id_seq OWNER TO postgres;

--
-- TOC entry 5474 (class 0 OID 0)
-- Dependencies: 236
-- Name: payments_payment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payments_payment_id_seq OWNED BY public.payments.payment_id;


--
-- TOC entry 239 (class 1259 OID 17727)
-- Name: refunds; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.refunds (
    refund_id bigint NOT NULL,
    payment_id bigint NOT NULL,
    registration_id bigint NOT NULL,
    refund_reference character varying(100),
    amount numeric(10,2) NOT NULL,
    reason text,
    status character varying(20) DEFAULT 'REQUESTED'::character varying NOT NULL,
    requested_at timestamp with time zone DEFAULT now() NOT NULL,
    processed_at timestamp with time zone,
    CONSTRAINT chk_refunds_amount CHECK ((amount > (0)::numeric)),
    CONSTRAINT chk_refunds_status CHECK (((status)::text = ANY ((ARRAY['REQUESTED'::character varying, 'PROCESSING'::character varying, 'COMPLETED'::character varying, 'FAILED'::character varying])::text[])))
);


ALTER TABLE public.refunds OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 17726)
-- Name: refunds_refund_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.refunds_refund_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.refunds_refund_id_seq OWNER TO postgres;

--
-- TOC entry 5475 (class 0 OID 0)
-- Dependencies: 238
-- Name: refunds_refund_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.refunds_refund_id_seq OWNED BY public.refunds.refund_id;


--
-- TOC entry 251 (class 1259 OID 17894)
-- Name: registration_field_values; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registration_field_values (
    value_id bigint NOT NULL,
    registration_id bigint NOT NULL,
    field_id bigint NOT NULL,
    field_value text NOT NULL
);


ALTER TABLE public.registration_field_values OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 17893)
-- Name: registration_field_values_value_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.registration_field_values_value_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.registration_field_values_value_id_seq OWNER TO postgres;

--
-- TOC entry 5476 (class 0 OID 0)
-- Dependencies: 250
-- Name: registration_field_values_value_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.registration_field_values_value_id_seq OWNED BY public.registration_field_values.value_id;


--
-- TOC entry 229 (class 1259 OID 17549)
-- Name: registrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registrations (
    registration_id bigint NOT NULL,
    event_id bigint NOT NULL,
    participant_id bigint NOT NULL,
    registration_number character varying(30) NOT NULL,
    status character varying(30) DEFAULT 'PENDING_PAYMENT'::character varying NOT NULL,
    registered_at timestamp with time zone DEFAULT now() NOT NULL,
    cancelled_at timestamp with time zone,
    total_amount numeric(10,2) DEFAULT 0 NOT NULL,
    CONSTRAINT chk_registrations_amount CHECK ((total_amount >= (0)::numeric)),
    CONSTRAINT chk_registrations_status CHECK (((status)::text = ANY ((ARRAY['PENDING_PAYMENT'::character varying, 'CONFIRMED'::character varying, 'CANCELLED'::character varying, 'WAITLISTED'::character varying, 'ATTENDED'::character varying, 'NO_SHOW'::character varying])::text[])))
);


ALTER TABLE public.registrations OWNER TO postgres;

--
-- TOC entry 228 (class 1259 OID 17548)
-- Name: registrations_registration_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.registrations_registration_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.registrations_registration_id_seq OWNER TO postgres;

--
-- TOC entry 5477 (class 0 OID 0)
-- Dependencies: 228
-- Name: registrations_registration_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.registrations_registration_id_seq OWNED BY public.registrations.registration_id;


--
-- TOC entry 259 (class 1259 OID 18028)
-- Name: session_speakers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.session_speakers (
    session_id bigint NOT NULL,
    speaker_id bigint NOT NULL,
    speaker_role character varying(30) DEFAULT 'SPEAKER'::character varying NOT NULL,
    display_order integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_session_speakers_display_order CHECK ((display_order > 0)),
    CONSTRAINT chk_session_speakers_role CHECK (((speaker_role)::text = ANY ((ARRAY['SPEAKER'::character varying, 'HOST'::character varying, 'MENTOR'::character varying, 'JUDGE'::character varying, 'PANELIST'::character varying, 'GUEST'::character varying])::text[])))
);


ALTER TABLE public.session_speakers OWNER TO postgres;

--
-- TOC entry 257 (class 1259 OID 17987)
-- Name: speakers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.speakers (
    speaker_id bigint NOT NULL,
    full_name character varying(150) NOT NULL,
    email character varying(255),
    phone character varying(20),
    job_title character varying(150),
    company_name character varying(200),
    bio text,
    expertise text,
    profile_image_url text,
    linkedin_url text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.speakers OWNER TO postgres;

--
-- TOC entry 256 (class 1259 OID 17986)
-- Name: speakers_speaker_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.speakers_speaker_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.speakers_speaker_id_seq OWNER TO postgres;

--
-- TOC entry 5478 (class 0 OID 0)
-- Dependencies: 256
-- Name: speakers_speaker_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.speakers_speaker_id_seq OWNED BY public.speakers.speaker_id;


--
-- TOC entry 269 (class 1259 OID 18167)
-- Name: support_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.support_requests (
    support_id integer NOT NULL,
    user_id integer NOT NULL,
    event_id integer,
    issue_type character varying(100) NOT NULL,
    message text NOT NULL,
    status character varying(20) DEFAULT 'PENDING'::character varying,
    admin_reply text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_support_status CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'IN_PROGRESS'::character varying, 'RESOLVED'::character varying])::text[])))
);


ALTER TABLE public.support_requests OWNER TO postgres;

--
-- TOC entry 268 (class 1259 OID 18166)
-- Name: support_requests_support_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.support_requests_support_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.support_requests_support_id_seq OWNER TO postgres;

--
-- TOC entry 5479 (class 0 OID 0)
-- Dependencies: 268
-- Name: support_requests_support_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.support_requests_support_id_seq OWNED BY public.support_requests.support_id;


--
-- TOC entry 233 (class 1259 OID 17617)
-- Name: tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tickets (
    ticket_id bigint NOT NULL,
    registration_id bigint NOT NULL,
    ticket_number character varying(50) NOT NULL,
    qr_token uuid DEFAULT gen_random_uuid() NOT NULL,
    ticket_url text,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    issued_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_tickets_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'USED'::character varying, 'CANCELLED'::character varying, 'EXPIRED'::character varying])::text[])))
);


ALTER TABLE public.tickets OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 17616)
-- Name: tickets_ticket_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tickets_ticket_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tickets_ticket_id_seq OWNER TO postgres;

--
-- TOC entry 5480 (class 0 OID 0)
-- Dependencies: 232
-- Name: tickets_ticket_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tickets_ticket_id_seq OWNED BY public.tickets.ticket_id;


--
-- TOC entry 227 (class 1259 OID 17529)
-- Name: user_interests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_interests (
    user_id bigint NOT NULL,
    category_id bigint NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.user_interests OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 17419)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id bigint NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash text NOT NULL,
    phone character varying(15),
    role character varying(20) NOT NULL,
    profile_image_url text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_users_role CHECK (((role)::text = ANY ((ARRAY['ORGANIZER'::character varying, 'ATTENDEE'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 17418)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_user_id_seq OWNER TO postgres;

--
-- TOC entry 5481 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;


--
-- TOC entry 231 (class 1259 OID 17582)
-- Name: waitlist_entries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.waitlist_entries (
    waitlist_id bigint NOT NULL,
    event_id bigint NOT NULL,
    participant_id bigint NOT NULL,
    registration_id bigint,
    "position" integer NOT NULL,
    status character varying(20) DEFAULT 'WAITING'::character varying NOT NULL,
    joined_at timestamp with time zone DEFAULT now() NOT NULL,
    promoted_at timestamp with time zone,
    CONSTRAINT chk_waitlist_position CHECK (("position" > 0)),
    CONSTRAINT chk_waitlist_status CHECK (((status)::text = ANY ((ARRAY['WAITING'::character varying, 'PROMOTED'::character varying, 'CANCELLED'::character varying, 'EXPIRED'::character varying])::text[])))
);


ALTER TABLE public.waitlist_entries OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 17581)
-- Name: waitlist_entries_waitlist_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.waitlist_entries_waitlist_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.waitlist_entries_waitlist_id_seq OWNER TO postgres;

--
-- TOC entry 5482 (class 0 OID 0)
-- Dependencies: 230
-- Name: waitlist_entries_waitlist_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.waitlist_entries_waitlist_id_seq OWNED BY public.waitlist_entries.waitlist_id;


--
-- TOC entry 5033 (class 2604 OID 17846)
-- Name: activity_logs log_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs ALTER COLUMN log_id SET DEFAULT nextval('public.activity_logs_log_id_seq'::regclass);


--
-- TOC entry 5015 (class 2604 OID 17650)
-- Name: attendance attendance_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance ALTER COLUMN attendance_id SET DEFAULT nextval('public.attendance_attendance_id_seq'::regclass);


--
-- TOC entry 4990 (class 2604 OID 17447)
-- Name: categories category_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories ALTER COLUMN category_id SET DEFAULT nextval('public.categories_category_id_seq'::regclass);


--
-- TOC entry 5064 (class 2604 OID 18152)
-- Name: contact_messages contact_message_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contact_messages ALTER COLUMN contact_message_id SET DEFAULT nextval('public.contact_messages_contact_message_id_seq'::regclass);


--
-- TOC entry 5031 (class 2604 OID 17820)
-- Name: event_announcements announcement_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_announcements ALTER COLUMN announcement_id SET DEFAULT nextval('public.event_announcements_announcement_id_seq'::regclass);


--
-- TOC entry 5057 (class 2604 OID 18071)
-- Name: event_check_in_codes code_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_check_in_codes ALTER COLUMN code_id SET DEFAULT nextval('public.event_check_in_codes_code_id_seq'::regclass);


--
-- TOC entry 5035 (class 2604 OID 17871)
-- Name: event_custom_fields field_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_custom_fields ALTER COLUMN field_id SET DEFAULT nextval('public.event_custom_fields_field_id_seq'::regclass);


--
-- TOC entry 5040 (class 2604 OID 17942)
-- Name: event_food_menu menu_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_food_menu ALTER COLUMN menu_id SET DEFAULT nextval('public.event_food_menu_menu_id_seq'::regclass);


--
-- TOC entry 5000 (class 2604 OID 17511)
-- Name: event_images image_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_images ALTER COLUMN image_id SET DEFAULT nextval('public.event_images_image_id_seq'::regclass);


--
-- TOC entry 5042 (class 2604 OID 17960)
-- Name: event_sessions session_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_sessions ALTER COLUMN session_id SET DEFAULT nextval('public.event_sessions_session_id_seq'::regclass);


--
-- TOC entry 5059 (class 2604 OID 18104)
-- Name: event_views view_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_views ALTER COLUMN view_id SET DEFAULT nextval('public.event_views_view_id_seq'::regclass);


--
-- TOC entry 4993 (class 2604 OID 17464)
-- Name: events event_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events ALTER COLUMN event_id SET DEFAULT nextval('public.events_event_id_seq'::regclass);


--
-- TOC entry 5028 (class 2604 OID 17790)
-- Name: feedback feedback_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.feedback ALTER COLUMN feedback_id SET DEFAULT nextval('public.feedback_feedback_id_seq'::regclass);


--
-- TOC entry 5025 (class 2604 OID 17762)
-- Name: notifications notification_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN notification_id SET DEFAULT nextval('public.notifications_notification_id_seq'::regclass);


--
-- TOC entry 5018 (class 2604 OID 17689)
-- Name: payments payment_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments ALTER COLUMN payment_id SET DEFAULT nextval('public.payments_payment_id_seq'::regclass);


--
-- TOC entry 5022 (class 2604 OID 17730)
-- Name: refunds refund_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds ALTER COLUMN refund_id SET DEFAULT nextval('public.refunds_refund_id_seq'::regclass);


--
-- TOC entry 5039 (class 2604 OID 17897)
-- Name: registration_field_values value_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_field_values ALTER COLUMN value_id SET DEFAULT nextval('public.registration_field_values_value_id_seq'::regclass);


--
-- TOC entry 5004 (class 2604 OID 17552)
-- Name: registrations registration_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registrations ALTER COLUMN registration_id SET DEFAULT nextval('public.registrations_registration_id_seq'::regclass);


--
-- TOC entry 5046 (class 2604 OID 17990)
-- Name: speakers speaker_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.speakers ALTER COLUMN speaker_id SET DEFAULT nextval('public.speakers_speaker_id_seq'::regclass);


--
-- TOC entry 5067 (class 2604 OID 18170)
-- Name: support_requests support_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_requests ALTER COLUMN support_id SET DEFAULT nextval('public.support_requests_support_id_seq'::regclass);


--
-- TOC entry 5011 (class 2604 OID 17620)
-- Name: tickets ticket_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets ALTER COLUMN ticket_id SET DEFAULT nextval('public.tickets_ticket_id_seq'::regclass);


--
-- TOC entry 4986 (class 2604 OID 17422)
-- Name: users user_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- TOC entry 5008 (class 2604 OID 17585)
-- Name: waitlist_entries waitlist_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.waitlist_entries ALTER COLUMN waitlist_id SET DEFAULT nextval('public.waitlist_entries_waitlist_id_seq'::regclass);


--
-- TOC entry 5432 (class 0 OID 17843)
-- Dependencies: 247
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activity_logs (log_id, user_id, event_id, action, entity_type, entity_id, description, ip_address, created_at, request_metadata, duration_ms) FROM stdin;
1	2	\N	UPDATE	NOTIFICATION	12	Marked notification as read.	127.0.0.1	2026-12-15 17:10:38.808002+05:30	\N	\N
2	2	\N	UPDATE	NOTIFICATION	10	Marked notification as read.	127.0.0.1	2026-12-15 17:10:40.763157+05:30	\N	\N
3	2	9	CREATE	FEEDBACK	2	Submitted feedback for 'Startup Networking Meetup'.	127.0.0.1	2026-12-15 17:11:09.853202+05:30	\N	\N
4	3	\N	UPDATE	NOTIFICATION	16	Marked notification as read.	127.0.0.1	2026-12-15 17:14:52.948155+05:30	\N	\N
5	3	7	CREATE	ANNOUNCEMENT	2	Published announcement 'xyz'.	127.0.0.1	2026-12-15 17:15:12.183371+05:30	\N	\N
6	3	9	CREATE	ANNOUNCEMENT	3	Published announcement 'sss'.	127.0.0.1	2026-12-15 17:33:14.190001+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 176, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	176
7	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-15 22:03:36.591993+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 873, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	873
8	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-15 22:20:40.628546+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 1125, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	1125
9	3	\N	UPDATE	CONTACT_MESSAGE	3	Changed contact message status to RESOLVED.	127.0.0.1	2026-12-15 22:22:11.088171+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 370, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	370
10	3	\N	UPDATE	CATEGORY	7	Set category 'Arts & Culture' to inactive.	127.0.0.1	2026-12-15 22:22:34.345173+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 13, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	13
11	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-15 22:28:45.320025+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 616, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	616
12	4	\N	LOGIN	AUTH	4	Logged in as 'p@gmail.com'.	127.0.0.1	2026-12-15 22:31:10.212079+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 605, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	605
13	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-15 22:48:29.316292+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 246, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	246
14	3	\N	DELETE	NOTIFICATION	16	Deleted notification.	127.0.0.1	2026-12-15 22:48:43.030077+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 5, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	5
17	3	\N	CREATE	CATEGORY	12	Created category 'xyz'.	127.0.0.1	2026-12-15 22:51:26.587447+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 122, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	122
18	3	\N	UPDATE	CATEGORY	12	Updated category 'xyz'.	127.0.0.1	2026-12-15 22:51:45.436776+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 76, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	76
19	3	\N	DELETE	CATEGORY	12	Deleted category 'xyz'.	127.0.0.1	2026-12-15 22:51:49.855144+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 4, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	4
20	3	9	CREATE	EVENT_SESSION	15	Created session 'fbgf'.	127.0.0.1	2026-12-15 22:52:48.416229+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 408, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	408
21	3	9	UPDATE	SESSION_SPEAKERS	15	Updated speakers for session 'fbgf'.	127.0.0.1	2026-12-15 22:52:48.52264+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 13, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	13
23	3	\N	CREATE	SPEAKER	3	Created speaker 'fbf'.	127.0.0.1	2026-12-15 22:53:49.372536+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 353, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	353
24	3	\N	UPDATE	SPEAKER	3	Updated speaker 'fbf'.	127.0.0.1	2026-12-15 22:54:08.838684+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 36, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	36
25	3	4	UPDATE	ATTENDANCE_CUTOFF	4	Updated check-in closing time for 'Coding Hackathon 2026'.	127.0.0.1	2026-12-15 22:54:44.029262+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 11, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	11
26	3	4	UPDATE	ATTENDANCE_CUTOFF	4	Updated check-in closing time for 'Coding Hackathon 2026'.	127.0.0.1	2026-12-15 22:54:48.716381+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
27	3	\N	UPDATE	CONTACT_MESSAGE	4	Changed contact message status to IN_PROGRESS.	127.0.0.1	2026-12-15 22:54:56.805333+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
28	3	\N	UPDATE	CATEGORY	7	Set category 'Arts & Culture' to active.	127.0.0.1	2026-12-15 22:59:22.245091+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 13, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	13
29	3	9	DELETE	EVENT_SESSION	15	Deleted session 'fbgf'.	127.0.0.1	2026-12-15 22:59:39.791707+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 13, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	13
30	3	\N	DELETE	SPEAKER	3	Deleted speaker 'fbf'.	127.0.0.1	2026-12-15 23:00:22.480268+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 21, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	21
32	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-15 23:02:17.181799+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 588, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	588
15	3	\N	CREATE	EVENT	10	Created event 'xyz'.	127.0.0.1	2026-12-15 22:50:47.899198+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 471, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	471
16	3	\N	CREATE	ANNOUNCEMENT	4	Published announcement 'xyz'.	127.0.0.1	2026-12-15 22:51:12.026442+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 25, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	25
22	3	\N	CREATE	CUSTOM_FIELD	9	Created custom field 'vb'.	127.0.0.1	2026-12-15 22:53:04.244635+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 129, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	129
31	3	\N	DELETE	CUSTOM_FIELD	9	Deleted custom field 'vb'.	127.0.0.1	2026-12-15 23:00:35.220469+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
33	3	\N	DELETE	EVENT	10	Deleted event 'xyz'.	127.0.0.1	2026-12-15 23:02:25.3184+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 11, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	11
34	3	9	UPDATE	EVENT	9	Updated event 'Startup Networking Meetup'.	127.0.0.1	2026-12-15 23:02:39.349957+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 73, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	73
35	3	9	UPDATE	EVENT	9	Updated event 'Startup Networking Meetup'.	127.0.0.1	2026-12-15 23:02:52.165847+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
36	5	\N	CREATE	USER	5	Registered account for 'ashok@eventora.com'.	127.0.0.1	2026-12-15 23:03:43.716173+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 514, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	514
37	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-15 23:03:54.509723+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 284, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	284
38	5	11	CREATE	EVENT	11	Created event 'xyz'.	127.0.0.1	2026-12-15 23:07:25.117143+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 432, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	432
39	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-15 23:07:46.020342+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 282, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	282
40	6	\N	CREATE	USER	6	Registered account for 'arya@gmail.com'.	127.0.0.1	2026-12-15 23:08:24.80565+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 274, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	274
41	6	\N	LOGIN	AUTH	6	Logged in as 'arya@gmail.com'.	127.0.0.1	2026-12-15 23:08:31.493508+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 291, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	291
42	6	11	CREATE	REGISTRATION	11	Registered for 'xyz'.	127.0.0.1	2026-12-15 23:09:03.612167+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 125, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	125
43	6	11	CREATE	PAYMENT	6	Initiated payment for registration #11.	127.0.0.1	2026-12-15 23:09:07.093153+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 85, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	85
44	6	11	UPDATE	PAYMENT	6	Completed payment and confirmed registration.	127.0.0.1	2026-12-15 23:09:19.47084+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 95, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	95
45	6	\N	UPDATE	INTERESTS	6	Updated 1 interest categories.	127.0.0.1	2026-12-15 23:11:05.338909+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
46	6	11	CREATE	FEEDBACK	3	Submitted feedback for 'xyz'.	127.0.0.1	2026-12-15 23:11:20.601484+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 21, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	21
47	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-15 23:11:33.56111+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 289, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	289
48	5	11	UPDATE	ATTENDANCE_SETTINGS	11	Enabled attendance for 'xyz'.	127.0.0.1	2026-12-15 23:11:46.065363+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 26, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	26
49	5	11	CREATE	CHECK_IN_CODE	37	Generated check-in code for 'xyz'.	127.0.0.1	2026-12-15 23:11:46.121798+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 49, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	49
50	5	11	UPDATE	ATTENDANCE_CUTOFF	11	Updated check-in closing time for 'xyz'.	127.0.0.1	2026-12-15 23:11:55.274564+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 9, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	9
51	6	\N	LOGIN	AUTH	6	Logged in as 'arya@gmail.com'.	127.0.0.1	2026-12-15 23:12:11.415987+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 283, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	283
52	6	11	CHECK_IN	ATTENDANCE	6	Recorded event attendance.	127.0.0.1	2026-12-15 23:12:33.725175+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 439, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	439
53	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-15 23:12:55.877835+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 251, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	251
54	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-15 23:13:19.900137+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 256, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	256
55	5	11	CREATE	CHECK_IN_CODE	38	Generated check-in code for 'xyz'.	127.0.0.1	2026-12-15 23:13:25.450897+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 26, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	26
56	5	11	CREATE	CHECK_IN_CODE	39	Generated check-in code for 'xyz'.	127.0.0.1	2026-12-15 23:14:10.502171+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
57	5	11	CREATE	CHECK_IN_CODE	40	Generated check-in code for 'xyz'.	127.0.0.1	2026-12-15 23:14:55.517587+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
58	5	11	CREATE	CHECK_IN_CODE	41	Generated check-in code for 'xyz'.	127.0.0.1	2026-12-15 23:15:40.878752+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 24, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	24
59	5	11	UPDATE	ATTENDANCE_CUTOFF	11	Updated check-in window for 'xyz'.	127.0.0.1	2026-12-15 23:18:35.255985+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 38, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	38
60	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 18:12:46.394676+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 577, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	577
61	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 19:09:45.712131+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 958, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	958
62	3	\N	DELETE	NOTIFICATION	20	Deleted notification.	127.0.0.1	2026-12-16 19:09:53.7533+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 49, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	49
63	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 20:17:55.998268+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 993, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	993
64	3	12	CREATE	EVENT	12	Created event 'Engagement Ceremony'.	127.0.0.1	2026-12-16 20:24:30.56792+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 210, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	210
65	3	12	UPDATE	EVENT	12	Changed event 'Engagement Ceremony' status to PUBLISHED.	127.0.0.1	2026-12-16 20:26:57.712819+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 25, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	25
66	3	12	UPDATE	EVENT	12	Changed event 'Engagement Ceremony' status to DRAFT.	127.0.0.1	2026-12-16 20:27:00.171787+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 18, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	18
67	3	13	CREATE	EVENT	13	Created event 'Baby Shower Celebration'.	127.0.0.1	2026-12-16 20:56:28.783093+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 192, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	192
68	3	\N	CREATE	SPEAKER	4	Created speaker 'Aarav Mehta'.	127.0.0.1	2026-12-16 20:58:10.119659+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 629, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	629
69	3	\N	CREATE	SPEAKER	5	Created speaker 'Priya Shah'.	127.0.0.1	2026-12-16 20:59:30.99335+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 58, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	58
70	3	\N	CREATE	SPEAKER	6	Created speaker 'Dr. Neha Patel'.	127.0.0.1	2026-12-16 21:00:32.158594+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
72	3	\N	CREATE	SPEAKER	7	Created speaker 'Kavita Desai'.	127.0.0.1	2026-12-16 21:01:53.364853+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
75	3	12	CREATE	CUSTOM_FIELD	11	Created custom field 'Meal preference'.	127.0.0.1	2026-12-16 21:03:27.826481+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 23, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	23
76	3	12	CREATE	CUSTOM_FIELD	12	Created custom field 'Relationship to the couple'.	127.0.0.1	2026-12-16 21:03:46.389161+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 24, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	24
77	3	12	CREATE	CUSTOM_FIELD	13	Created custom field 'Song request for the couple'.	127.0.0.1	2026-12-16 21:03:58.098316+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 16, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	16
80	3	13	CREATE	CUSTOM_FIELD	16	Created custom field 'Relationship to the family'.	127.0.0.1	2026-12-16 21:05:02.284555+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 15, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	15
83	3	12	UPDATE	EVENT_SESSION	16	Updated session 'Guest Welcome & Family Introductions'.	127.0.0.1	2026-12-16 21:15:42.83996+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 66, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	66
85	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-16 21:15:49.343272+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 473, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	473
89	4	\N	LOGIN	AUTH	4	Logged in as 'p@gmail.com'.	127.0.0.1	2026-12-16 21:16:39.362563+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 328, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	328
93	3	12	CREATE	EVENT_SESSION	18	Created session 'Dinner & Refreshments'.	127.0.0.1	2026-12-16 21:20:51.175542+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 43, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	43
71	3	\N	UPDATE	SPEAKER	6	Updated speaker 'Dr. Neha Patel'.	127.0.0.1	2026-12-16 21:01:02.192433+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 23, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	23
73	3	\N	UPDATE	SPEAKER	7	Updated speaker 'Kavita Desai'.	127.0.0.1	2026-12-16 21:02:18.614076+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
74	3	12	CREATE	CUSTOM_FIELD	10	Created custom field 'Guests accompanying you'.	127.0.0.1	2026-12-16 21:02:55.220246+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 219, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	219
78	3	13	CREATE	CUSTOM_FIELD	14	Created custom field 'Guests accompanying you'.	127.0.0.1	2026-12-16 21:04:21.574493+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 20, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	20
79	3	13	CREATE	CUSTOM_FIELD	15	Created custom field 'Meal preference'.	127.0.0.1	2026-12-16 21:04:43.909085+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 20, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	20
81	3	12	CREATE	EVENT_SESSION	16	Created session 'Guest Welcome & Family Introductions'.	127.0.0.1	2026-12-16 21:08:20.414968+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 256, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	256
82	3	12	UPDATE	SESSION_SPEAKERS	16	Updated speakers for session 'Guest Welcome & Family Introductions'.	127.0.0.1	2026-12-16 21:08:20.730662+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 77, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	77
84	3	12	UPDATE	SESSION_SPEAKERS	16	Updated speakers for session 'Guest Welcome & Family Introductions'.	127.0.0.1	2026-12-16 21:15:42.933319+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 19, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	19
86	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 21:16:27.559018+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 327, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	327
87	3	13	UPDATE	EVENT	13	Changed event 'Baby Shower Celebration' status to PUBLISHED.	127.0.0.1	2026-12-16 21:16:32.643627+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
88	3	12	UPDATE	EVENT	12	Changed event 'Engagement Ceremony' status to PUBLISHED.	127.0.0.1	2026-12-16 21:16:33.686112+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
90	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 21:19:39.373691+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 318, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	318
91	3	12	CREATE	EVENT_SESSION	17	Created session 'Ring Ceremony & Blessings'.	127.0.0.1	2026-12-16 21:20:21.19302+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 177, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	177
92	3	12	UPDATE	SESSION_SPEAKERS	17	Updated speakers for session 'Ring Ceremony & Blessings'.	127.0.0.1	2026-12-16 21:20:21.345222+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 11, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	11
94	3	12	UPDATE	SESSION_SPEAKERS	18	Updated speakers for session 'Dinner & Refreshments'.	127.0.0.1	2026-12-16 21:20:51.241621+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 9, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	9
95	3	12	CREATE	EVENT_SESSION	19	Created session 'Couple Photo Booth'.	127.0.0.1	2026-12-16 21:21:07.23369+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 37, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	37
96	3	12	UPDATE	SESSION_SPEAKERS	19	Updated speakers for session 'Couple Photo Booth'.	127.0.0.1	2026-12-16 21:21:07.29453+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 6, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	6
97	3	13	CREATE	EVENT_SESSION	20	Created session 'Guest Welcome & Refreshments'.	127.0.0.1	2026-12-16 21:23:36.345686+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 132, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	132
98	3	13	UPDATE	SESSION_SPEAKERS	20	Updated speakers for session 'Guest Welcome & Refreshments'.	127.0.0.1	2026-12-16 21:23:36.497155+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 54, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	54
99	3	13	CREATE	EVENT_SESSION	21	Created session 'Baby Shower Games'.	127.0.0.1	2026-12-16 21:23:55.93634+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 40, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	40
100	3	13	UPDATE	SESSION_SPEAKERS	21	Updated speakers for session 'Baby Shower Games'.	127.0.0.1	2026-12-16 21:23:56.008838+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 14, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	14
101	3	13	CREATE	EVENT_SESSION	22	Created session 'Blessings & Gift Opening'.	127.0.0.1	2026-12-16 21:24:11.224129+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 32, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	32
102	3	13	UPDATE	SESSION_SPEAKERS	22	Updated speakers for session 'Blessings & Gift Opening'.	127.0.0.1	2026-12-16 21:24:11.288731+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
103	3	13	CREATE	EVENT_SESSION	23	Created session 'Dinner / Tea'.	127.0.0.1	2026-12-16 21:24:27.826778+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 30, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	30
104	3	13	UPDATE	SESSION_SPEAKERS	23	Updated speakers for session 'Dinner / Tea'.	127.0.0.1	2026-12-16 21:24:27.881963+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
105	3	13	CREATE	EVENT_SESSION	24	Created session 'Family Photo Booth'.	127.0.0.1	2026-12-16 21:24:47.652312+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 27, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	27
106	3	13	UPDATE	SESSION_SPEAKERS	24	Updated speakers for session 'Family Photo Booth'.	127.0.0.1	2026-12-16 21:24:47.705381+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
107	3	13	UPDATE	EVENT_SESSION	22	Updated session 'Blessings & Gift Opening'.	127.0.0.1	2026-12-16 21:24:57.119657+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 80, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	80
108	3	13	UPDATE	SESSION_SPEAKERS	22	Updated speakers for session 'Blessings & Gift Opening'.	127.0.0.1	2026-12-16 21:24:57.215197+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 6, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	6
109	3	13	CREATE	CUSTOM_FIELD	24	Created custom field 'Baby book message'.	127.0.0.1	2026-12-16 21:25:29.213511+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 29, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	29
110	3	13	CREATE	CUSTOM_FIELD	25	Created custom field 'Preferred game'.	127.0.0.1	2026-12-16 21:25:51.196174+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
111	3	2	UPDATE	EVENT	2	Updated event 'Python & FastAPI Workshop'.	127.0.0.1	2026-12-16 21:29:28.297995+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 381, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	381
112	3	8	UPDATE	EVENT	8	Updated event 'Photography Workshop'.	127.0.0.1	2026-12-16 21:35:26.963043+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 13, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	13
113	3	8	UPDATE	EVENT	8	Updated event 'Photography Workshop'.	127.0.0.1	2026-12-16 21:35:52.335639+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
114	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-16 21:37:11.182763+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 344, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	344
115	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-16 21:37:36.323581+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 262, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	262
117	5	11	UPDATE	ATTENDANCE_CUTOFF	11	Updated check-in window for 'xyz'.	127.0.0.1	2026-12-16 21:38:48.622961+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 9, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	9
118	5	11	CREATE	CHECK_IN_CODE	42	Generated check-in code for 'xyz'.	127.0.0.1	2026-12-16 21:38:49.007827+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 78, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	78
119	5	11	UPDATE	ATTENDANCE_SETTINGS	11	Disabled attendance for 'xyz'.	127.0.0.1	2026-12-16 21:38:54.270369+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 13, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	13
120	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 21:38:58.510173+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 252, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	252
121	3	8	UPDATE	ATTENDANCE_CUTOFF	8	Updated check-in window for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:39:09.840942+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
122	3	8	UPDATE	ATTENDANCE_CUTOFF	8	Updated check-in window for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:39:11.602979+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
123	3	8	UPDATE	ATTENDANCE_SETTINGS	8	Enabled attendance for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:39:13.129937+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
124	3	8	CREATE	CHECK_IN_CODE	43	Generated check-in code for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:39:13.176987+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 28, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	28
125	3	8	UPDATE	ATTENDANCE_CUTOFF	8	Updated check-in window for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:39:14.247925+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
126	3	8	UPDATE	EVENT	8	Updated event 'Photography Workshop'.	127.0.0.1	2026-12-16 21:39:37.813478+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
128	3	8	UPDATE	ATTENDANCE_CUTOFF	8	Updated check-in window for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:40:30.98362+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
129	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 21:42:31.491613+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 287, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	287
130	3	8	UPDATE	EVENT	8	Updated event 'Photography Workshop'.	127.0.0.1	2026-12-16 21:43:11.030963+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 17, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	17
131	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-16 21:43:27.64629+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 262, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	262
132	2	8	CREATE	REGISTRATION	12	Registered for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:43:44.944286+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 235, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	235
134	2	8	UPDATE	PAYMENT	7	Completed payment and confirmed registration.	127.0.0.1	2026-12-16 21:44:06.038222+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 64, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	64
135	3	8	UPDATE	ATTENDANCE_CUTOFF	8	Updated check-in window for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:44:37.763091+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 17, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	17
136	3	8	CREATE	CHECK_IN_CODE	45	Generated check-in code for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:44:37.808944+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 18, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	18
137	3	8	CREATE	CHECK_IN_CODE	46	Generated check-in code for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:45:22.840921+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
139	3	8	CREATE	CHECK_IN_CODE	47	Generated check-in code for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:46:08.210115+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 6, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	6
140	3	8	CREATE	CHECK_IN_CODE	48	Generated check-in code for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:46:53.225363+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
141	4	\N	LOGIN	AUTH	4	Logged in as 'p@gmail.com'.	127.0.0.1	2026-12-16 21:48:01.096036+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 334, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	334
142	3	8	UPDATE	EVENT	8	Updated event 'Photography Workshop'.	127.0.0.1	2026-12-16 21:48:38.449729+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 39, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	39
127	3	8	CREATE	CHECK_IN_CODE	44	Generated check-in code for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:40:22.846714+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 18, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	18
133	2	8	CREATE	PAYMENT	7	Initiated payment for registration #12.	127.0.0.1	2026-12-16 21:43:48.756951+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 256, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	256
138	2	8	CHECK_IN	ATTENDANCE	7	Recorded event attendance.	127.0.0.1	2026-12-16 21:46:03.08237+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 433, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	433
143	4	8	CREATE	WAITLIST	\N	Joined waitlist for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:48:48.696783+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 72, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	72
145	4	8	CREATE	WAITLIST	5	Joined waitlist for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:48:59.438665+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 16, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	16
147	3	8	UPDATE	EVENT	8	Updated event 'Photography Workshop'.	127.0.0.1	2026-12-16 21:49:44.274078+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
144	4	8	DELETE	WAITLIST	5	Left waitlist for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:48:54.78737+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 13, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	13
148	4	8	DELETE	WAITLIST	5	Left waitlist for 'Photography Workshop'.	127.0.0.1	2026-12-16 21:50:12.663413+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 23, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	23
146	3	\N	UPDATE	NOTIFICATION	38	Marked notification as read.	127.0.0.1	2026-12-16 21:49:13.881296+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
149	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-16 22:28:59.540696+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 502, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	502
150	5	11	UPDATE	EVENT	11	Updated event 'Career & Internship Connect Day'.	127.0.0.1	2026-12-16 22:31:31.632765+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 134, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	134
151	5	\N	UPDATE	PROFILE	5	Updated profile image.	127.0.0.1	2026-12-16 22:32:03.875305+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 14, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	14
152	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-16 22:32:13.91345+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 259, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	259
153	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 22:32:21.229811+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 256, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	256
154	3	\N	UPDATE	PROFILE	3	Updated profile image.	127.0.0.1	2026-12-16 22:32:33.16202+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 81, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	81
155	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-16 22:33:10.746621+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 283, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	283
156	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-16 22:40:22.659354+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 238, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	238
157	5	11	CREATE	CUSTOM_FIELD	26	Created custom field 'Current status'.	127.0.0.1	2026-12-16 22:40:58.808225+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 379, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	379
158	5	11	CREATE	CUSTOM_FIELD	27	Created custom field 'Target job role'.	127.0.0.1	2026-12-16 22:41:11.787001+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
159	5	11	CREATE	CUSTOM_FIELD	28	Created custom field 'Experience level'.	127.0.0.1	2026-12-16 22:41:30.936755+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 12, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	12
160	5	11	CREATE	CUSTOM_FIELD	29	Created custom field 'Resume link'.	127.0.0.1	2026-12-16 22:41:48.799091+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 11, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	11
161	5	11	CREATE	EVENT_SESSION	25	Created session 'Welcome & Event Orientation'.	127.0.0.1	2026-12-16 22:42:29.19036+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 108, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	108
162	5	11	UPDATE	SESSION_SPEAKERS	25	Updated speakers for session 'Welcome & Event Orientation'.	127.0.0.1	2026-12-16 22:42:29.274282+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
163	5	11	CREATE	EVENT_SESSION	26	Created session 'Career Guidance Talk'.	127.0.0.1	2026-12-16 22:44:22.644184+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 450, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	450
164	5	11	UPDATE	SESSION_SPEAKERS	26	Updated speakers for session 'Career Guidance Talk'.	127.0.0.1	2026-12-16 22:44:23.11657+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
165	5	11	CREATE	EVENT_SESSION	27	Created session 'Resume Review Clinic'.	127.0.0.1	2026-12-16 22:49:32.172415+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 432, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	432
166	5	11	UPDATE	SESSION_SPEAKERS	27	Updated speakers for session 'Resume Review Clinic'.	127.0.0.1	2026-12-16 22:49:32.637999+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 6, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	6
167	5	11	CREATE	EVENT_SESSION	28	Created session 'Mock Interview'.	127.0.0.1	2026-12-16 22:50:07.373832+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 28, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	28
168	5	11	UPDATE	SESSION_SPEAKERS	28	Updated speakers for session 'Mock Interview'.	127.0.0.1	2026-12-16 22:50:07.427053+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
175	3	2	UPDATE	EVENT	2	Updated event 'Python & FastAPI Workshop'.	127.0.0.1	2026-12-16 22:54:01.725409+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 40, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	40
169	5	11	CREATE	EVENT_SESSION	29	Created session 'Closing'.	127.0.0.1	2026-12-16 22:50:35.66482+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 77, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	77
173	3	3	UPDATE	EVENT	3	Updated event 'AI & Machine Learning Summit'.	127.0.0.1	2026-12-16 22:52:52.588507+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
177	2	3	CREATE	PAYMENT	8	Initiated payment for registration #2.	127.0.0.1	2026-12-16 22:55:26.392339+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 128, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	128
170	5	11	UPDATE	SESSION_SPEAKERS	29	Updated speakers for session 'Closing'.	127.0.0.1	2026-12-16 22:50:35.764989+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 9, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	9
176	3	3	UPDATE	EVENT	3	Updated event 'AI & Machine Learning Summit'.	127.0.0.1	2026-12-16 22:55:19.975048+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 11, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	11
171	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-16 22:51:00.095289+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 274, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	274
174	3	3	UPDATE	EVENT	3	Updated event 'AI & Machine Learning Summit'.	127.0.0.1	2026-12-16 22:53:05.605622+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
178	2	3	UPDATE	PAYMENT	8	Completed payment and confirmed registration.	127.0.0.1	2026-12-16 22:55:37.732539+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 232, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	232
172	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 22:51:56.044907+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 262, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	262
179	6	\N	LOGIN	AUTH	6	Logged in as 'arya@gmail.com'.	127.0.0.1	2026-12-16 22:56:09.777058+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 295, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	295
180	6	\N	UPDATE	INTERESTS	6	Updated 4 interest categories.	127.0.0.1	2026-12-16 22:56:28.892401+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
181	6	3	CREATE	WAITLIST	\N	Joined waitlist for 'AI & Machine Learning Summit'.	127.0.0.1	2026-12-16 22:56:33.964619+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 27, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	27
182	3	2	UPDATE	EVENT	2	Updated event 'Python & FastAPI Workshop'.	127.0.0.1	2026-12-16 22:57:07.158647+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 10, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	10
183	7	\N	CREATE	USER	7	Registered account for 'yash@gmail.com'.	127.0.0.1	2026-12-16 22:58:10.78789+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 331, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	331
184	7	\N	LOGIN	AUTH	7	Logged in as 'yash@gmail.com'.	127.0.0.1	2026-12-16 22:58:16.109839+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 259, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	259
185	7	\N	UPDATE	INTERESTS	7	Updated 2 interest categories.	127.0.0.1	2026-12-16 22:58:27.098493+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
186	3	2	UPDATE	EVENT	2	Updated event 'Python & FastAPI Workshop'.	127.0.0.1	2026-12-16 22:58:50.219385+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
187	3	2	UPDATE	EVENT	2	Updated event 'Python & FastAPI Workshop'.	127.0.0.1	2026-12-16 22:59:09.92683+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 14, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	14
188	7	2	CREATE	WAITLIST	\N	Joined waitlist for 'Python & FastAPI Workshop'.	127.0.0.1	2026-12-16 22:59:11.674355+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 16, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	16
189	4	\N	LOGIN	AUTH	4	Logged in as 'p@gmail.com'.	127.0.0.1	2026-12-16 22:59:28.566383+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 260, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	260
190	4	2	CREATE	WAITLIST	\N	Joined waitlist for 'Python & FastAPI Workshop'.	127.0.0.1	2026-12-16 22:59:40.142658+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 15, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	15
191	4	\N	DELETE	NOTIFICATION	17	Deleted notification.	127.0.0.1	2026-12-16 22:59:55.308436+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
192	4	\N	DELETE	NOTIFICATION	19	Deleted notification.	127.0.0.1	2026-12-16 22:59:56.575508+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 5, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	5
193	3	5	UPDATE	EVENT	5	Updated event 'Grand Wedding Celebration'.	127.0.0.1	2026-12-16 23:00:59.915504+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 9, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	9
194	3	7	UPDATE	EVENT	7	Updated event 'Fashion Design Workshop'.	127.0.0.1	2026-12-16 23:01:49.640911+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 7, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	7
195	3	\N	UPDATE	NOTIFICATION	40	Marked notification as read.	127.0.0.1	2026-12-16 23:02:13.268919+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 9, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	9
196	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-16 23:21:03.577495+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 343, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	343
197	4	\N	LOGIN	AUTH	4	Logged in as 'p@gmail.com'.	127.0.0.1	2026-12-16 23:24:31.234149+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 275, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	275
201	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-16 23:24:56.764302+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 333, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	333
198	3	9	UPDATE	EVENT	9	Changed event 'Startup Networking Meetup' status to PUBLISHED.	127.0.0.1	2026-12-16 23:24:48.689293+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 64, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	64
199	3	9	UPDATE	EVENT	9	Changed event 'Startup Networking Meetup' status to DRAFT.	127.0.0.1	2026-12-16 23:24:50.834542+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 4, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	4
200	3	9	UPDATE	EVENT	9	Changed event 'Startup Networking Meetup' status to PUBLISHED.	127.0.0.1	2026-12-16 23:24:51.532182+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 6, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	6
202	2	\N	DELETE	NOTIFICATION	18	Deleted notification.	127.0.0.1	2026-12-16 23:25:26.426115+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 8, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	8
203	6	\N	LOGIN	AUTH	6	Logged in as 'arya@gmail.com'.	127.0.0.1	2026-12-16 23:38:32.853699+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 380, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	380
204	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-16 23:42:16.623127+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 332, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	332
205	4	\N	LOGIN	AUTH	4	Logged in as 'p@gmail.com'.	127.0.0.1	2026-12-16 23:44:41.918227+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 276, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	276
206	6	\N	LOGIN	AUTH	6	Logged in as 'arya@gmail.com'.	127.0.0.1	2026-12-16 23:48:42.079107+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 374, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	374
207	6	8	CREATE	REGISTRATION	13	Registered for 'Photography Workshop'.	127.0.0.1	2026-12-16 23:49:01.515455+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 518, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	518
208	6	8	CREATE	PAYMENT	9	Initiated payment for registration #13.	127.0.0.1	2026-12-16 23:49:35.100115+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 35, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	35
209	6	8	UPDATE	PAYMENT	9	Completed payment and confirmed registration.	127.0.0.1	2026-12-16 23:49:35.150027+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 32, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	32
210	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-17 09:53:10.232346+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 660, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	660
211	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-17 09:56:24.700073+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 572, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	572
212	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-17 09:59:12.132249+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 583, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	583
213	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-17 10:00:13.862041+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 594, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	594
214	5	11	UPDATE	EVENT	11	Updated event 'Career & Internship Connect Day'.	127.0.0.1	2026-12-17 10:00:32.587079+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 117, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	117
215	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-17 10:00:42.785428+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 666, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	666
216	5	\N	LOGIN	AUTH	5	Logged in as 'ashok@eventora.com'.	127.0.0.1	2026-12-17 10:01:10.74876+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 596, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	596
217	5	11	UPDATE	EVENT	11	Updated event 'Career & Internship Connect Day'.	127.0.0.1	2026-12-17 10:02:26.090963+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 353, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	353
218	5	11	UPDATE	EVENT	11	Updated event 'Career & Internship Connect Day'.	127.0.0.1	2026-12-17 10:03:24.544485+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 17, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	17
219	2	13	CREATE	REGISTRATION	14	Registered for 'Baby Shower Celebration'.	127.0.0.1	2026-12-17 10:17:40.158148+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 209, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	209
220	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-17 10:17:53.093167+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 603, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	603
221	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-17 11:52:24.561681+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 619, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	619
222	2	\N	LOGIN	AUTH	2	Logged in as 'd@gmail.com'.	127.0.0.1	2026-12-17 11:55:04.734791+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 591, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	591
223	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-17 11:57:04.27323+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 600, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	600
224	3	\N	LOGIN	AUTH	3	Logged in as 'k@eventora.com'.	127.0.0.1	2026-12-17 12:16:40.888694+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 592, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	592
225	3	7	UPDATE	ATTENDANCE_SETTINGS	7	Enabled attendance for 'Fashion Design Workshop'.	127.0.0.1	2026-12-17 12:30:28.499266+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 32, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	32
226	3	7	UPDATE	ATTENDANCE_CUTOFF	7	Updated check-in window for 'Fashion Design Workshop'.	127.0.0.1	2026-12-17 12:31:15.990236+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 377, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	377
227	3	7	CREATE	CHECK_IN_CODE	49	Generated check-in code for 'Fashion Design Workshop'.	127.0.0.1	2026-12-17 12:31:16.404683+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 88, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	88
228	3	7	CREATE	CHECK_IN_CODE	50	Generated check-in code for 'Fashion Design Workshop'.	127.0.0.1	2026-12-17 12:31:41.618914+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 20, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	20
229	3	7	UPDATE	ATTENDANCE_CUTOFF	7	Updated check-in window for 'Fashion Design Workshop'.	127.0.0.1	2026-12-17 12:31:49.976838+05:30	{"user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0", "device_type": "Desktop", "duration_ms": 11, "browser_name": "Firefox", "browser_version": "162.0", "operating_system": "Windows"}	11
\.


--
-- TOC entry 5420 (class 0 OID 17647)
-- Dependencies: 235
-- Data for Name: attendance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendance (attendance_id, ticket_id, event_id, participant_id, checked_in_by, checked_in_at, status) FROM stdin;
4	9	9	4	4	2026-11-13 17:46:47.789923+05:30	CHECKED_IN
5	10	4	4	4	2026-11-15 12:16:37.381941+05:30	CHECKED_IN
6	11	11	6	6	2026-12-15 23:12:33.725175+05:30	CHECKED_IN
7	12	8	2	2	2026-12-16 21:46:03.08237+05:30	CHECKED_IN
\.


--
-- TOC entry 5407 (class 0 OID 17444)
-- Dependencies: 222
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (category_id, name, description, is_active, created_at) FROM stdin;
2	Technology	Technology, AI, coding, hackathons and other technology-related events.	t	2026-10-02 14:16:06.69682+05:30
5	Business & Entrepreneurship	Startup, business, networking and entrepreneurship events.	t	2026-10-08 13:04:54.204253+05:30
6	Education	Seminars, academic events, conferences and educational programs.	t	2026-10-08 13:05:08.972434+05:30
8	Health & Wellness	Health awareness, fitness, yoga and wellness events.	t	2026-10-08 13:05:39.375627+05:30
9	Sports & Fitness	Sports competitions, fitness activities and tournaments	t	2026-10-08 13:05:50.518473+05:30
10	Career & Jobs	Career fairs, placement drives, job fairs and professional events.	t	2026-10-08 13:06:00.498756+05:30
11	Social & Community	Community gatherings, social activities and awareness programs.	t	2026-10-08 13:06:11.482204+05:30
1	Wedding & Celebrations	Weddings, engagements, birthdays, anniversaries and other celebration events	t	2026-10-02 14:16:06.69682+05:30
3	WorkShops	Practical learning, training and skill development workshops.	t	2026-10-05 11:41:51.871095+05:30
7	Arts & Culture	Art exhibitions, cultural programs, music and creative events.	t	2026-10-08 13:05:23.186635+05:30
\.


--
-- TOC entry 5452 (class 0 OID 18149)
-- Dependencies: 267
-- Data for Name: contact_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contact_messages (contact_message_id, name, email, subject, message, status, created_at) FROM stdin;
1	Dhruvisha Bhaliya	dhruvi@gmail.com	Event Experience Improvement	I would like to suggest adding a clear event timeline with session times, venue details, and registration deadlines. This would help attendees plan ahead.	IN_PROGRESS	2026-12-15 13:41:32.977283+05:30
2	Dhruvi	d@gmail.com	Event Schedule and Status	Could you please share the event schedule and explain where I can check the latest event status and updates?	IN_PROGRESS	2026-12-15 13:48:49.008698+05:30
3	Khushi Bhaliya	bhaliyada05@gmail.com	Help with Event Registration	Could you please explain how to register for an event and where I can find registration details and deadlines?	RESOLVED	2026-12-15 13:53:47.851652+05:30
4	Dhruvisha Bhaliya	dhruvibhaliya01@gmail.com	Request for Event Details	Could you please provide more information about upcoming events, including the schedule, venue, ticket price, and available sessions?	IN_PROGRESS	2026-12-15 14:02:08.94099+05:30
5	panth patel	panth@gmail.com	Account and Registration Assistance	I need help finding my event registrations and checking their current status. Please let me know how to view these details.	NEW	2026-12-15 14:19:28.270232+05:30
6	Arya patel	arya@gmail.com	Information About Eventora	I would like to learn how to browse events, register for an event, access my ticket, and check in on the event day. Please share the steps.	NEW	2026-12-15 23:10:32.64691+05:30
7	vruddhi	v@gmail.com	Event	Newly events	NEW	2026-12-17 09:58:40.863864+05:30
\.


--
-- TOC entry 5430 (class 0 OID 17817)
-- Dependencies: 245
-- Data for Name: event_announcements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_announcements (announcement_id, event_id, organizer_id, title, message, created_at) FROM stdin;
1	4	3	Venue entrance update	Please enter through Gate B. The event check-in desk is beside the main lobby.	2026-11-15 11:24:02.687508+05:30
2	7	3	xyz	fdgfbf	2026-12-15 17:15:12.183371+05:30
3	9	3	sss	bfgbgn	2026-12-15 17:33:14.190001+05:30
\.


--
-- TOC entry 5448 (class 0 OID 18088)
-- Dependencies: 263
-- Data for Name: event_attendance_cutoffs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_attendance_cutoffs (event_id, check_in_closes_at, check_in_opens_at) FROM stdin;
9	2026-11-13 18:26:00+05:30	\N
4	2026-11-15 19:00:00+05:30	\N
11	2026-12-16 22:00:00+05:30	2026-12-16 21:00:00+05:30
8	2026-12-16 22:00:00+05:30	2026-12-16 21:00:00+05:30
7	2027-01-20 19:00:00+05:30	2026-12-13 13:00:00+05:30
\.


--
-- TOC entry 5445 (class 0 OID 18054)
-- Dependencies: 260
-- Data for Name: event_attendance_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_attendance_settings (event_id, enabled) FROM stdin;
2	f
9	t
4	t
11	f
8	t
7	t
\.


--
-- TOC entry 5447 (class 0 OID 18068)
-- Dependencies: 262
-- Data for Name: event_check_in_codes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_check_in_codes (code_id, event_id, token, expires_at, created_at) FROM stdin;
33	9	41de7e64e922470e94e65d645dce6536	2026-11-13 18:14:33.269738+05:30	2026-11-13 18:13:03.26312+05:30
34	9	5963b1338b4c41e2b3102696ff7da815	2026-11-13 18:15:18.301831+05:30	2026-11-13 18:13:48.295586+05:30
36	4	650e4e4c630b44fe891962a691ce4b22	2026-11-15 12:18:37.670394+05:30	2026-11-15 12:17:07.659219+05:30
47	8	515329cb8d2b4147a6dacaabe69c586d	2026-12-16 21:47:38.212977+05:30	2026-12-16 21:46:08.210115+05:30
48	8	b93de70df433467e969bad991ffddcf3	2026-12-16 21:48:23.229432+05:30	2026-12-16 21:46:53.225363+05:30
49	7	2017987c8a5143bfaf495d1a5c599d96	2026-12-17 12:32:46.410021+05:30	2026-12-17 12:31:16.404683+05:30
50	7	76a01997fde747298d822ef4f5cfef25	2026-12-17 12:33:11.628998+05:30	2026-12-17 12:31:41.618914+05:30
\.


--
-- TOC entry 5434 (class 0 OID 17868)
-- Dependencies: 249
-- Data for Name: event_custom_fields; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_custom_fields (field_id, event_id, field_name, field_type, is_required, display_order, options, created_at) FROM stdin;
1	2	Experience Level	SELECT	t	1	["Beginner", "Intermediate", "Advanced"]	2026-10-07 21:56:04.743857+05:30
2	2	Programming Language	SELECT	t	2	["Python", "Java", "JavaScript", "C++"]	2026-10-07 21:56:04.743857+05:30
3	2	College	TEXT	t	3	\N	2026-10-07 21:56:04.743857+05:30
6	8	Experience Level	SELECT	t	2	{"options": ["Beginner", "Intermediate", "Advanced"]}	2026-10-08 18:35:22.286613+05:30
10	12	Guests accompanying you	NUMBER	t	1	null	2026-12-16 21:02:55.220246+05:30
11	12	Meal preference	SELECT	t	2	{"options": ["Vegetarian", "Jain", "Vegan", "No preference"]}	2026-12-16 21:03:27.826481+05:30
12	12	Relationship to the couple	SELECT	f	3	{"options": ["Family", "Friend", "Colleague", "Other"]}	2026-12-16 21:03:46.389161+05:30
13	12	Song request for the couple	TEXT	f	4	null	2026-12-16 21:03:58.098316+05:30
14	13	Guests accompanying you	NUMBER	t	1	null	2026-12-16 21:04:21.574493+05:30
15	13	Meal preference	SELECT	t	2	{"options": ["Vegetarian", "Jain", "Vegan", "No preference"]}	2026-12-16 21:04:43.909085+05:30
16	13	Relationship to the family	SELECT	f	3	{"options": ["Family", "Friend", "Colleague", "Other"]}	2026-12-16 21:05:02.284555+05:30
24	13	Baby book message	TEXTAREA	f	5	null	2026-12-16 21:25:29.213511+05:30
25	13	Preferred game	SELECT	f	4	{"options": ["Baby Bingo", "Guess the Baby Food", "Advice Card", "No preference"]}	2026-12-16 21:25:51.196174+05:30
26	11	Current status	SELECT	t	1	{"options": ["Student", "Recent graduate", "Working professional"]}	2026-12-16 22:40:58.808225+05:30
27	11	Target job role	TEXT	t	2	null	2026-12-16 22:41:11.787001+05:30
28	11	Experience level	SELECT	t	3	{"options": ["No experience", "Less than 1 year", "1–3 years", "More than 3 years"]}	2026-12-16 22:41:30.936755+05:30
29	11	Resume link	TEXT	f	4	null	2026-12-16 22:41:48.799091+05:30
4	6	Meal Preference	SELECT	t	1	{"options": ["Vegetarian", "Jain", "Vegan", "No preference"]}	2026-10-08 17:15:15.250541+05:30
5	6	Birthday Message	TEXTAREA	f	2	\N	2026-10-08 17:16:15.634008+05:30
7	8	Camera Type	TEXT	f	1	\N	2026-10-08 18:35:41.087658+05:30
30	3	Experience Level	SELECT	t	1	{"options": ["Beginner", "Intermediate", "Advanced"]}	2026-12-16 23:16:18.344059+05:30
31	3	Summit Topic	SELECT	t	2	{"options": ["Artificial Intelligence", "Machine Learning", "Generative AI"]}	2026-12-16 23:16:18.344059+05:30
32	5	Guest Count	NUMBER	t	1	\N	2026-12-16 23:16:18.344059+05:30
33	5	Meal Preference	SELECT	t	2	{"options": ["Vegetarian", "Jain", "Vegan", "No preference"]}	2026-12-16 23:16:18.344059+05:30
34	7	Fashion Design Experience	SELECT	t	1	{"options": ["Beginner", "Intermediate", "Advanced"]}	2026-12-16 23:16:18.344059+05:30
35	7	Sewing Machine Available	SELECT	f	2	{"options": ["Yes", "No"]}	2026-12-16 23:16:18.344059+05:30
36	9	Attendee Role	SELECT	t	1	{"options": ["Founder", "Investor", "Student", "Professional"]}	2026-12-16 23:16:18.344059+05:30
37	9	Startup or Company Name	TEXT	f	2	\N	2026-12-16 23:16:18.344059+05:30
\.


--
-- TOC entry 5438 (class 0 OID 17939)
-- Dependencies: 253
-- Data for Name: event_food_menu; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_food_menu (menu_id, event_id, item_name, food_category, description, is_vegetarian, price) FROM stdin;
4	12	Paneer Butter Masala	Main Course	Rich and creamy paneer curry served with Indian spices.	t	180.00
5	12	Veg Biryani	Main Course	Fragrant basmati rice cooked with vegetables and spices.	t	150.00
6	12	Gulab Jamun	Dessert	Traditional Indian sweet served with sugar syrup.	t	80.00
7	13	Welcome Mocktail	Beverages	Refreshing fruit-based welcome drink.	t	60.00
8	13	Paneer Tikka	Starter	Grilled paneer marinated with Indian spices.	t	120.00
9	13	Veg Pulao	Main Course	Aromatic rice cooked with fresh vegetables.	t	140.00
10	13	Dal Fry	Main Course	Traditional Indian lentils with spices.	t	100.00
11	13	Chocolate Pastry	Dessert	Delicious chocolate-flavoured pastry.	t	80.00
12	8	Tea and Water	Beverages	Tea and drinking water.	t	0.00
13	6	Birthday Cake	Dessert	Birthday cake served during the celebration.	t	0.00
14	7	Tea and Farsan	Refreshment	Tea and Gujarati snacks.	t	0.00
15	6	Juice and Snacks	Refreshment	Juice and light snacks for guests.	t	0.00
18	9	Networking Snack Box	Refreshment	Light vegetarian snacks and water.	t	0.00
19	5	Gujarati Dinner Thali	Main Course	Traditional vegetarian Gujarati meal.	t	0.00
20	3	Conference Lunch	Lunch	Vegetarian lunch for registered attendees.	t	0.00
21	2	Tea and Snack Box	Refreshment	Tea, water and light snacks.	t	0.00
22	3	Tea and Coffee	Beverages	Tea, coffee and drinking water.	t	0.00
27	11	Career Fair Lunch	Lunch	Vegetarian lunch for registered attendees.	t	0.00
28	11	Tea and Coffee	Beverages	Tea, coffee and drinking water.	t	0.00
\.


--
-- TOC entry 5411 (class 0 OID 17508)
-- Dependencies: 226
-- Data for Name: event_images; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_images (image_id, event_id, image_url, display_order, created_at) FROM stdin;
1	2	/uploads/events/7c64bc78136443248dcc019b040c10d1.jpg	1	2026-10-02 17:57:51.53782+05:30
2	3	/uploads/events/61802b59e25b4c548eac8c5644cd412d.jpg	1	2026-10-08 13:11:02.021413+05:30
3	4	/uploads/events/591e2705aa29463e8c84bfb5b2703c6d.jpg	1	2026-10-08 13:13:50.180778+05:30
4	5	/uploads/events/38e8073550894c3d8b6d40f410332e4b.jpg	1	2026-10-08 13:18:21.101151+05:30
5	6	/uploads/events/e773e5cf5c684c4d9df97bc178fe1759.jpg	1	2026-10-08 13:23:07.251046+05:30
6	7	/uploads/events/40010497c966420fa267727444dbf4ec.jpg	1	2026-10-08 13:27:15.280715+05:30
7	8	/uploads/events/98179b7fd39a4445a96b000ebec6f440.jpg	1	2026-10-08 13:30:33.033527+05:30
8	9	/uploads/events/5db5784a7a7a401580dd02690d03670f.jpg	1	2026-10-08 13:32:55.078373+05:30
11	12	/uploads/events/8b931ccf62da42458c68c540a3cf793d.jpg	1	2026-12-16 20:24:30.56792+05:30
12	13	/uploads/events/4f8cd449f7ff410a8eb9757cfdd67aae.jpg	1	2026-12-16 20:56:28.783093+05:30
10	11	/uploads/events/fba487d284a14595b1a435d8d028a687.jpg	1	2026-12-15 23:07:25.117143+05:30
\.


--
-- TOC entry 5440 (class 0 OID 17957)
-- Dependencies: 255
-- Data for Name: event_sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_sessions (session_id, event_id, session_name, description, start_datetime, end_datetime, display_order, created_at, updated_at) FROM stdin;
40	9	Founder Introductions	Meet founders and introduce your business interests.	2026-11-13 07:00:00+05:30	2026-11-13 08:00:00+05:30	1	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
16	12	Guest Welcome & Family Introductions	\N	2027-05-03 17:00:00+05:30	2027-05-03 17:30:00+05:30	1	2026-12-16 21:08:20.414968+05:30	2026-12-16 21:08:20.414968+05:30
17	12	Ring Ceremony & Blessings	\N	2027-05-03 17:30:00+05:30	2027-05-03 18:30:00+05:30	2	2026-12-16 21:20:21.19302+05:30	2026-12-16 21:20:21.19302+05:30
18	12	Dinner & Refreshments	\N	2027-05-03 19:00:00+05:30	2027-05-03 20:30:00+05:30	3	2026-12-16 21:20:51.175542+05:30	2026-12-16 21:20:51.175542+05:30
19	12	Couple Photo Booth	\N	2027-05-03 20:30:00+05:30	2027-05-03 21:30:00+05:30	4	2026-12-16 21:21:07.23369+05:30	2026-12-16 21:21:07.23369+05:30
20	13	Guest Welcome & Refreshments	\N	2027-03-14 11:00:00+05:30	2027-03-14 11:30:00+05:30	1	2026-12-16 21:23:36.345686+05:30	2026-12-16 21:23:36.345686+05:30
21	13	Baby Shower Games	\N	2027-03-14 11:30:00+05:30	2027-03-14 12:30:00+05:30	2	2026-12-16 21:23:55.93634+05:30	2026-12-16 21:23:55.93634+05:30
22	13	Blessings & Gift Opening	\N	2027-03-14 12:30:00+05:30	2027-03-14 13:30:00+05:30	3	2026-12-16 21:24:11.224129+05:30	2026-12-16 21:24:11.224129+05:30
23	13	Dinner / Tea	\N	2027-03-14 13:30:00+05:30	2027-03-14 14:30:00+05:30	4	2026-12-16 21:24:27.826778+05:30	2026-12-16 21:24:27.826778+05:30
24	13	Family Photo Booth	\N	2027-03-14 14:30:00+05:30	2027-03-14 15:30:00+05:30	5	2026-12-16 21:24:47.652312+05:30	2026-12-16 21:24:47.652312+05:30
25	11	Welcome & Event Orientation	\N	2026-12-24 23:07:00+05:30	2026-12-24 23:25:00+05:30	1	2026-12-16 22:42:29.19036+05:30	2026-12-16 22:42:29.19036+05:30
26	11	Career Guidance Talk	\N	2026-12-24 23:25:00+05:30	2026-12-25 00:00:00+05:30	2	2026-12-16 22:44:22.644184+05:30	2026-12-16 22:44:22.644184+05:30
27	11	Resume Review Clinic	\N	2026-12-25 00:00:00+05:30	2026-12-25 01:00:00+05:30	3	2026-12-16 22:49:32.172415+05:30	2026-12-16 22:49:32.172415+05:30
28	11	Mock Interview	\N	2026-12-25 01:00:00+05:30	2026-12-25 01:45:00+05:30	4	2026-12-16 22:50:07.373832+05:30	2026-12-16 22:50:07.373832+05:30
29	11	Closing	\N	2026-12-25 01:45:00+05:30	2026-12-25 02:06:00+05:30	5	2026-12-16 22:50:35.66482+05:30	2026-12-16 22:50:35.66482+05:30
30	3	AI Summit Opening	Welcome and introduction to the summit.	2026-12-17 09:30:00+05:30	2026-12-17 10:00:00+05:30	1	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
31	8	Photography Basics	Camera settings and getting started.	2026-12-18 10:00:00+05:30	2026-12-18 11:00:00+05:30	1	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
32	2	FastAPI Hands-on Lab	Build REST endpoints using FastAPI.	2026-12-17 08:30:00+05:30	2026-12-17 10:15:00+05:30	2	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
33	7	Garment Design Practice	Guided practice creating a basic garment concept.	2027-01-20 16:30:00+05:30	2027-01-20 19:00:00+05:30	3	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
34	2	Workshop Introduction	Welcome and workshop overview.	2026-12-17 08:00:00+05:30	2026-12-17 08:30:00+05:30	1	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
35	7	Fabric and Design Selection	Explore fabric choices and basic design planning.	2027-01-20 14:45:00+05:30	2027-01-20 16:15:00+05:30	2	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
37	6	Cake and Celebration	Cake cutting and birthday photos.	2026-12-20 17:30:00+05:30	2026-12-20 18:30:00+05:30	2	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
38	8	Portrait Photography Clinic	Guided portrait photography practice.	2026-12-18 12:30:00+05:30	2026-12-18 14:00:00+05:30	3	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
39	6	Dinner and Music	Dinner and music for guests.	2026-12-20 18:30:00+05:30	2026-12-20 20:00:00+05:30	3	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
41	7	Fashion Illustration Basics	Introduction to fashion sketches and illustration.	2027-01-20 13:00:00+05:30	2027-01-20 14:30:00+05:30	1	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
42	2	Database Integration and Demo	Connect the API to a database and present the result.	2026-12-17 10:30:00+05:30	2026-12-17 12:00:00+05:30	3	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
43	6	Birthday Welcome	Welcome guests and introduce the celebration.	2026-12-20 17:00:00+05:30	2026-12-20 17:30:00+05:30	1	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
44	3	Generative AI and Q&A	Generative AI discussion followed by audience questions.	2026-12-17 11:30:00+05:30	2026-12-17 13:00:00+05:30	3	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
45	8	Composition Practice	Practise framing, light and composition.	2026-12-18 11:15:00+05:30	2026-12-18 12:15:00+05:30	2	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
46	3	Machine Learning in Practice	Examples of practical machine-learning applications.	2026-12-17 10:00:00+05:30	2026-12-17 11:15:00+05:30	2	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
47	9	Startup Networking	Networking time for founders and professionals.	2026-11-13 08:15:00+05:30	2026-11-13 12:00:00+05:30	2	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
36	9	Founder Q&A	Questions and discussion with startup founders.	2026-11-13 13:00:00+05:30	2026-11-13 17:30:00+05:30	3	2026-12-16 23:16:04.346942+05:30	2026-12-16 23:16:04.346942+05:30
14	4	Hackathon Project Demo	Teams present their completed hackathon projects.	2026-12-18 16:00:00+05:30	2026-12-18 17:00:00+05:30	1	2026-10-13 09:38:04.902588+05:30	2026-10-13 09:38:04.902588+05:30
6	5	Ganesh Puja and Mandap Blessing	Begin the wedding day with prayers and blessings.	2026-12-21 07:00:00+05:30	2026-12-21 07:30:00+05:30	1	2026-10-08 13:43:49.49539+05:30	2026-11-11 18:13:09.3597+05:30
7	5	Guest Welcome and Breakfast	Welcome family and guests with breakfast.	2026-12-21 07:30:00+05:30	2026-12-21 08:15:00+05:30	2	2026-10-08 13:43:49.49539+05:30	2026-11-11 17:08:53.302574+05:30
8	5	Haldi / Pithi Ceremony	A family haldi ceremony with blessings for the couple.	2026-12-21 08:15:00+05:30	2026-12-21 09:00:00+05:30	3	2026-10-08 13:43:49.49539+05:30	2026-11-15 11:47:10.793563+05:30
9	5	Mehndi Ceremony	Mehndi and henna activity for interested guests.	2026-12-21 09:00:00+05:30	2026-12-21 10:30:00+05:30	4	2026-10-08 13:43:49.49539+05:30	2026-10-08 13:43:49.49539+05:30
10	5	Wedding Preparations and Family Photos	Final preparations and family photographs.	2026-12-21 10:30:00+05:30	2026-12-21 11:00:00+05:30	5	2026-10-08 13:43:49.49539+05:30	2026-10-08 13:43:49.49539+05:30
48	5	Baraat Procession and Welcome	Welcome the wedding procession and guests.	2026-12-21 11:00:00+05:30	2026-12-21 11:45:00+05:30	6	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
49	5	Jaimala / Varmala	The couple exchanges garlands.	2026-12-21 11:45:00+05:30	2026-12-21 12:15:00+05:30	7	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
50	5	Antarpat and Kanyadaan	Traditional wedding rituals with family blessings.	2026-12-21 12:15:00+05:30	2026-12-21 13:00:00+05:30	8	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
51	5	Hasta Melap and Mangal Pheras	The couple completes the main wedding vows and pheras.	2026-12-21 13:00:00+05:30	2026-12-21 14:00:00+05:30	9	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
52	5	Saptapadi and Family Blessings	Seven steps and blessings from family members.	2026-12-21 14:00:00+05:30	2026-12-21 14:30:00+05:30	10	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
53	5	Wedding Lunch	Lunch for wedding guests.	2026-12-21 14:30:00+05:30	2026-12-21 16:00:00+05:30	11	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
54	5	Couple and Family Photography	Photography time for the couple and family groups.	2026-12-21 16:00:00+05:30	2026-12-21 17:00:00+05:30	12	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
55	5	Garba and Family Dance	Gujarati garba and family dance celebration.	2026-12-21 17:00:00+05:30	2026-12-21 18:00:00+05:30	13	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
56	5	Reception and Couple Entrance	Reception welcome and the couple entrance.	2026-12-21 18:00:00+05:30	2026-12-21 19:00:00+05:30	14	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
57	5	Reception Dinner	Dinner for reception guests.	2026-12-21 19:00:00+05:30	2026-12-21 21:00:00+05:30	15	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
58	5	Open Dance and Celebration	Music and open dance for family and guests.	2026-12-21 21:00:00+05:30	2026-12-21 22:30:00+05:30	16	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
59	5	Farewell and Closing	Thank guests and close the wedding celebration.	2026-12-21 22:30:00+05:30	2026-12-21 23:00:00+05:30	17	2026-12-16 23:22:41.041366+05:30	2026-12-16 23:22:41.041366+05:30
\.


--
-- TOC entry 5443 (class 0 OID 18003)
-- Dependencies: 258
-- Data for Name: event_speakers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_speakers (event_id, speaker_id, speaker_role, display_order, created_at) FROM stdin;
9	2	SPEAKER	1	2026-12-15 23:02:52.165847+05:30
2	2	SPEAKER	1	2026-12-16 22:59:09.92683+05:30
\.


--
-- TOC entry 5450 (class 0 OID 18101)
-- Dependencies: 265
-- Data for Name: event_views; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_views (view_id, event_id, user_id, view_count, reminder_6h_sent, reminder_1h_sent, last_viewed_at) FROM stdin;
1	4	4	1	f	f	2026-11-13 18:16:04.918861+05:30
3	11	6	2	f	f	2026-12-15 23:08:56.06862+05:30
4	12	4	1	f	f	2026-12-16 21:16:45.361656+05:30
5	8	2	1	f	f	2026-12-16 21:43:31.853531+05:30
6	8	4	1	f	f	2026-12-16 21:48:44.603519+05:30
9	11	2	2	f	f	2026-12-16 22:51:04.052846+05:30
11	2	4	1	f	f	2026-12-16 22:59:38.739082+05:30
12	13	4	1	f	f	2026-12-16 23:16:42.684149+05:30
13	12	6	1	f	f	2026-12-16 23:39:05.759214+05:30
14	13	6	1	f	f	2026-12-16 23:41:37.986018+05:30
15	8	6	2	f	f	2026-12-16 23:48:47.689579+05:30
10	3	6	2	f	f	2026-12-16 23:49:48.330917+05:30
16	7	6	1	f	f	2026-12-16 23:49:52.795145+05:30
17	6	6	1	f	f	2026-12-16 23:49:59.849332+05:30
2	7	2	2	f	f	2026-12-17 10:17:15.73928+05:30
8	13	2	3	f	f	2026-12-17 10:17:21.150438+05:30
7	12	2	3	f	f	2026-12-17 11:56:02.46195+05:30
\.


--
-- TOC entry 5409 (class 0 OID 17461)
-- Dependencies: 224
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.events (event_id, organizer_id, category_id, title, description, event_type, banner_url, start_datetime, end_datetime, venue_name, address, latitude, longitude, capacity, registration_deadline, price, currency, is_paid, status, created_at, updated_at, attendance_enabled) FROM stdin;
4	3	2	Coding Hackathon 2026	A one-day coding hackathon for building innovative software solutions.	HACKATHON	/uploads/events/591e2705aa29463e8c84bfb5b2703c6d.jpg	2026-12-18 09:00:00+05:30	2026-12-18 17:00:00+05:30	IT Innovation Hub	Ahmedabad, Gujarat	23.022500	72.571400	150	2026-12-17 23:59:00+05:30	0.00	INR	f	PUBLISHED	2026-10-08 13:13:50.180778+05:30	2026-10-08 13:13:50.180778+05:30	\N
2	3	2	Python & FastAPI Workshop	Build a small REST API using Python, FastAPI and database integration.	WORKSHOP	/uploads/events/7c64bc78136443248dcc019b040c10d1.jpg	2026-12-17 08:00:00+05:30	2026-12-17 12:00:00+05:30	IT Innovation Hub Ahmedabad	IT Innovation Hub, Ahmedabad	23.012800	72.510500	1	2026-12-17 07:00:00+05:30	499.00	INR	t	PUBLISHED	2026-10-02 17:57:51.53782+05:30	2026-12-16 22:59:09.92683+05:30	\N
3	3	2	AI & Machine Learning Summit	Conference covering Artificial Intelligence, Machine Learning and Generative AI.	CONFERENCE	/uploads/events/61802b59e25b4c548eac8c5644cd412d.jpg	2026-12-17 09:30:00+05:30	2026-12-17 13:00:00+05:30	Science City Auditorium	Ahmedabad, Gujarat	23.070700	72.517500	1	2026-12-17 08:30:00+05:30	999.00	INR	t	PUBLISHED	2026-10-08 13:11:02.021413+05:30	2026-12-16 22:55:19.975048+05:30	\N
13	3	1	Baby Shower Celebration	Celebrate the beautiful journey of motherhood with a joyful Baby Shower Celebration!\n\nJoin us for a memorable day filled with happiness, blessings, family activities, fun games, music, and delicious food.\n\nOur celebration brings family members and friends together to bless the expecting mother and welcome the upcoming little one.\n\n**Event Highlights:**\n- Beautiful baby shower decorations\n- Traditional baby shower ceremony\n- Fun games and activities\n- Gift exchange for the expecting mother\n- Music and entertainment\n- Photography and memorable moments\n- Delicious lunch and refreshments\n\n**Entry Fee:** ₹299 per person\n\nWe look forward to celebrating this special occasion with you!	BABY_SHOWER	/uploads/events/4f8cd449f7ff410a8eb9757cfdd67aae.jpg	2027-03-14 11:00:00+05:30	2027-03-14 16:00:00+05:30	Green Garden Banquet	Satellite Road, Near Jodhpur Cross Road, Ahmedabad, Gujarat 380015, India	23.029000	72.507000	150	2027-03-10 23:59:00+05:30	299.00	INR	t	PUBLISHED	2026-12-16 20:56:28.783093+05:30	2026-12-16 21:16:32.643627+05:30	\N
12	3	1	Engagement Ceremony	Join us to celebrate a beautiful engagement ceremony filled with love, happiness, and memorable moments.\n\nThe event includes traditional engagement rituals, ring exchange, family celebrations, music, photography, and a delicious dinner.\n\nFriends and family members are warmly invited to be part of this special occasion.\n\n**Event Highlights:**\n- Traditional engagement ceremony\n- Ring exchange celebration\n- Beautiful stage decoration\n- Music and entertainment\n- Photography and family moments\n- Dinner and refreshments\n\n**Entry:** Free	ENGAGEMENT	/uploads/events/8b931ccf62da42458c68c540a3cf793d.jpg	2027-05-03 17:00:00+05:30	2027-05-03 22:00:00+05:30	The Celebration Palace	SG Highway, Near Iscon Cross Road, Ahmedabad, Gujarat 380015, India	23.022500	72.571400	300	2027-01-03 23:59:00+05:30	0.00	INR	f	PUBLISHED	2026-12-16 20:24:30.56792+05:30	2026-12-16 21:16:33.686112+05:30	\N
5	3	1	Grand Wedding Celebration	A beautiful wedding celebration with family, friends and traditional ceremonies.	WEDDING	/uploads/events/38e8073550894c3d8b6d40f410332e4b.jpg	2026-12-21 07:00:00+05:30	2026-12-21 23:00:00+05:30	Royal Celebration Hall	Ahmedabad, Gujarat	23.022500	72.571400	500	2026-12-20 23:59:00+05:30	0.00	INR	f	PUBLISHED	2026-10-08 13:18:21.101151+05:30	2026-12-16 23:00:59.915504+05:30	\N
6	3	1	Birthday Celebration	A private birthday celebration with dinner, music and entertainment.	BIRTHDAY	/uploads/events/e773e5cf5c684c4d9df97bc178fe1759.jpg	2026-12-20 17:00:00+05:30	2026-12-20 20:00:00+05:30	Celebration Garden	Ahmedabad, Gujarat	23.022500	72.571400	150	2026-12-19 23:59:00+05:30	0.00	INR	f	PUBLISHED	2026-10-08 13:23:07.251046+05:30	2026-10-08 13:23:07.251046+05:30	\N
7	3	3	Fashion Design Workshop	Learn fashion illustration, fabric selection and basic garment design.	Conferencing	/uploads/events/40010497c966420fa267727444dbf4ec.jpg	2027-01-20 13:00:00+05:30	2027-01-20 19:00:00+05:30	Creative Design Studio	Ahmedabad, Gujarat	23.022500	72.571400	1	2027-01-19 23:59:00+05:30	499.00	INR	t	PUBLISHED	2026-10-08 13:27:15.280715+05:30	2026-12-16 23:01:49.640911+05:30	\N
8	3	3	Photography Workshop	Learn photography composition, camera settings and portrait photography.	WORKSHOP	/uploads/events/98179b7fd39a4445a96b000ebec6f440.jpg	2026-12-18 10:00:00+05:30	2026-12-18 14:00:00+05:30	Creative Studio	Ahmedabad, Gujarat	23.022500	72.571400	2	2026-12-17 23:59:00+05:30	799.00	INR	t	PUBLISHED	2026-10-08 13:30:33.033527+05:30	2026-12-16 21:49:44.274078+05:30	\N
9	3	5	Startup Networking Meetup	Meet founders, developers, investors and entrepreneurs.	NETWORKING	/uploads/events/5db5784a7a7a401580dd02690d03670f.jpg	2026-11-13 07:00:00+05:30	2026-11-13 18:15:00+05:30	Business Hub	Ahmedabad, Gujarat	23.022500	72.571400	2	2026-11-11 16:45:00+05:30	299.00	INR	t	PUBLISHED	2026-10-08 13:32:55.078373+05:30	2026-12-16 23:24:51.532182+05:30	\N
11	5	10	Career & Internship Connect Day	Meet employers, explore internships and entry-level roles, and get practical advice on preparing for interviews.	CAREER_FAIR	/uploads/events/fba487d284a14595b1a435d8d028a687.jpg	2026-12-24 23:07:00+05:30	2026-12-25 02:06:00+05:30	Gujarat University Convention Centre	University Road, Navrangpura, Ahmedabad, Gujarat 380009	23.035000	72.546000	5	2026-12-23 21:06:00+05:30	100.00	INR	t	PUBLISHED	2026-12-15 23:07:25.117143+05:30	2026-12-17 10:03:24.544485+05:30	\N
\.


--
-- TOC entry 5428 (class 0 OID 17787)
-- Dependencies: 243
-- Data for Name: feedback; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.feedback (feedback_id, event_id, participant_id, rating, review, created_at, updated_at) FROM stdin;
1	4	2	2	The hackathon did not meet my expectations. The overall participant experience could be improved with clearer guidance and better support throughout the event. I hope the organizers use this feedback to make future hackathons more engaging.	2026-12-15 16:35:09.431197+05:30	2026-12-15 16:35:09.431197+05:30
2	9	2	5	The meetup was enjoyable and well organized. I had a great time meeting other founders and professionals, and the conversations were valuable. I’d be happy to attend again.	2026-12-15 17:11:09.853202+05:30	2026-12-15 17:11:09.853202+05:30
3	11	6	4	The event was a useful opportunity to explore career paths and internship options. I appreciated the chance to connect with people and learn more. Adding more time for one-to-one conversations could make the experience even better.	2026-12-15 23:11:20.601484+05:30	2026-12-15 23:11:20.601484+05:30
\.


--
-- TOC entry 5426 (class 0 OID 17759)
-- Dependencies: 241
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (notification_id, user_id, event_id, title, message, notification_type, is_read, created_at) FROM stdin;
9	4	4	Registration confirmed	Your registration for Coding Hackathon 2026 is confirmed.	REGISTRATION_CONFIRMED	f	2026-11-13 18:16:07.839376+05:30
11	3	7	Attendee joined the waitlist	Dhruvi Bhaliya joined the waitlist for Fashion Design Workshop (position 1).	ORGANIZER_WAITLIST_JOINED	t	2026-11-13 18:21:32.597723+05:30
13	4	4	Event update: Venue entrance update	Please enter through Gate B. The event check-in desk is beside the main lobby.	EVENT_ANNOUNCEMENT	f	2026-11-15 11:24:02.828007+05:30
14	4	4	You’re checked in	Your attendance for Coding Hackathon 2026 has been recorded.	ATTENDANCE_CHECKED_IN	f	2026-11-15 12:16:37.381941+05:30
15	3	4	New Event Feedback	Dhruvi Bhaliya submitted 2/5 rating for Coding Hackathon 2026.	FEEDBACK	t	2026-12-15 16:35:09.431197+05:30
12	2	4	Event update: Venue entrance update	Please enter through Gate B. The event check-in desk is beside the main lobby.	EVENT_ANNOUNCEMENT	t	2026-11-15 11:24:02.828007+05:30
10	2	7	You joined the waitlist	You are number 1 on the waitlist for Fashion Design Workshop.	WAITLIST_JOINED	t	2026-11-13 18:21:32.597723+05:30
34	2	8	You’re checked in	Your attendance for Photography Workshop has been recorded.	ATTENDANCE_CHECKED_IN	f	2026-12-16 21:46:03.08237+05:30
21	5	11	Event created successfully	xyz has been added to your events.	EVENT_CREATED	f	2026-12-15 23:07:25.117143+05:30
22	6	11	Complete your event registration	Your registration for xyz is waiting for payment.	REGISTRATION_PENDING_PAYMENT	f	2026-12-15 23:09:03.612167+05:30
23	5	11	Registration awaiting payment	arya started registering for xyz and is waiting for payment.	ORGANIZER_REGISTRATION	f	2026-12-15 23:09:03.612167+05:30
24	6	11	Payment confirmed	Your payment and registration for xyz are confirmed.	PAYMENT_CONFIRMED	f	2026-12-15 23:09:19.47084+05:30
25	5	11	Payment received	arya completed payment for xyz.	ORGANIZER_PAYMENT_CONFIRMED	f	2026-12-15 23:09:19.47084+05:30
26	5	11	New Event Feedback	arya submitted 4/5 rating for xyz.	FEEDBACK	f	2026-12-15 23:11:20.601484+05:30
27	6	11	You’re checked in	Your attendance for xyz has been recorded.	ATTENDANCE_CHECKED_IN	f	2026-12-15 23:12:33.725175+05:30
28	3	12	Event created successfully	Engagement Ceremony has been added to your events.	EVENT_CREATED	f	2026-12-16 20:24:30.56792+05:30
29	3	13	Event created successfully	Baby Shower Celebration has been added to your events.	EVENT_CREATED	f	2026-12-16 20:56:28.783093+05:30
30	2	8	Complete your event registration	Your registration for Photography Workshop is waiting for payment.	REGISTRATION_PENDING_PAYMENT	f	2026-12-16 21:43:44.944286+05:30
31	3	8	Registration awaiting payment	Dhruvi Bhaliya started registering for Photography Workshop and is waiting for payment.	ORGANIZER_REGISTRATION	f	2026-12-16 21:43:44.944286+05:30
32	2	8	Payment confirmed	Your payment and registration for Photography Workshop are confirmed.	PAYMENT_CONFIRMED	f	2026-12-16 21:44:06.038222+05:30
33	3	8	Payment received	Dhruvi Bhaliya completed payment for Photography Workshop.	ORGANIZER_PAYMENT_CONFIRMED	f	2026-12-16 21:44:06.038222+05:30
35	4	8	You joined the waitlist	You are number 1 on the waitlist for Photography Workshop.	WAITLIST_JOINED	f	2026-12-16 21:48:48.696783+05:30
36	3	8	Attendee joined the waitlist	Panth joined the waitlist for Photography Workshop (position 1).	ORGANIZER_WAITLIST_JOINED	f	2026-12-16 21:48:48.696783+05:30
37	4	8	You joined the waitlist	You are number 1 on the waitlist for Photography Workshop.	WAITLIST_JOINED	f	2026-12-16 21:48:59.438665+05:30
38	3	8	Attendee joined the waitlist	Panth joined the waitlist for Photography Workshop (position 1).	ORGANIZER_WAITLIST_JOINED	t	2026-12-16 21:48:59.438665+05:30
39	4	8	A seat is available	A seat is available for Photography Workshop. Register within 24 hours to claim it.	WAITLIST_OFFER	f	2026-12-16 21:49:49.488243+05:30
41	2	3	Payment confirmed	Your payment and registration for AI & Machine Learning Summit are confirmed.	PAYMENT_CONFIRMED	f	2026-12-16 22:55:37.732539+05:30
42	3	3	Payment received	Dhruvi Bhaliya completed payment for AI & Machine Learning Summit.	ORGANIZER_PAYMENT_CONFIRMED	f	2026-12-16 22:55:37.732539+05:30
43	6	3	You joined the waitlist	You are number 1 on the waitlist for AI & Machine Learning Summit.	WAITLIST_JOINED	f	2026-12-16 22:56:33.964619+05:30
44	3	3	Attendee joined the waitlist	arya joined the waitlist for AI & Machine Learning Summit (position 1).	ORGANIZER_WAITLIST_JOINED	f	2026-12-16 22:56:33.964619+05:30
45	7	2	You joined the waitlist	You are number 1 on the waitlist for Python & FastAPI Workshop.	WAITLIST_JOINED	f	2026-12-16 22:59:11.674355+05:30
46	3	2	Attendee joined the waitlist	yash Patil joined the waitlist for Python & FastAPI Workshop (position 1).	ORGANIZER_WAITLIST_JOINED	f	2026-12-16 22:59:11.674355+05:30
47	4	2	You joined the waitlist	You are number 2 on the waitlist for Python & FastAPI Workshop.	WAITLIST_JOINED	f	2026-12-16 22:59:40.142658+05:30
48	3	2	Attendee joined the waitlist	Panth joined the waitlist for Python & FastAPI Workshop (position 2).	ORGANIZER_WAITLIST_JOINED	f	2026-12-16 22:59:40.142658+05:30
40	3	8	Waitlist seat offer sent	A seat offer was sent to the next attendee on the waitlist for Photography Workshop.	ORGANIZER_WAITLIST_OFFER	t	2026-12-16 21:49:49.488243+05:30
49	6	8	Complete your event registration	Your registration for Photography Workshop is waiting for payment.	REGISTRATION_PENDING_PAYMENT	f	2026-12-16 23:49:01.515455+05:30
50	3	8	Registration awaiting payment	arya started registering for Photography Workshop and is waiting for payment.	ORGANIZER_REGISTRATION	f	2026-12-16 23:49:01.515455+05:30
51	6	8	Payment confirmed	Your payment and registration for Photography Workshop are confirmed.	PAYMENT_CONFIRMED	f	2026-12-16 23:49:35.150027+05:30
52	3	8	Payment received	arya completed payment for Photography Workshop.	ORGANIZER_PAYMENT_CONFIRMED	f	2026-12-16 23:49:35.150027+05:30
53	2	13	Complete your event registration	Your registration for Baby Shower Celebration is waiting for payment.	REGISTRATION_PENDING_PAYMENT	f	2026-12-17 10:17:40.158148+05:30
54	3	13	Registration awaiting payment	Dhruvi Bhaliya started registering for Baby Shower Celebration and is waiting for payment.	ORGANIZER_REGISTRATION	f	2026-12-17 10:17:40.158148+05:30
\.


--
-- TOC entry 5422 (class 0 OID 17686)
-- Dependencies: 237
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (payment_id, registration_id, participant_id, event_id, payment_reference, gateway_transaction_id, amount, currency, payment_method, status, paid_at, created_at) FROM stdin;
1	3	2	9	EVP-3926D5D896154F73B93E08487127B099	MOCK-DE45113BAA4A4D2EB694D29F5AE338EC	299.00	INR	UPI	SUCCESS	2026-11-11 11:49:40.525303+05:30	2026-11-11 11:49:22.089097+05:30
2	6	4	5	EVP-F2308B6D9B1E4FF181AAF62E8D178CC0	MOCK-0FE9DF219B7E4BBDA2E8B12979082182	300.00	INR	UPI	SUCCESS	2026-11-11 18:14:10.641595+05:30	2026-11-11 18:13:53.451289+05:30
4	8	4	7	EVP-0D77A32A880945B695153E9699964168	MOCK-E5881BAB05A548B48CE2844DBA4BDAEE	499.00	INR	UPI	SUCCESS	2026-11-11 23:48:50.452797+05:30	2026-11-11 23:48:13.808289+05:30
5	9	4	9	EVP-BCD16FFBFE734E0CA467196806C0BE54	MOCK-DA8B682A9FA44DD38DB4A4CDF5D6FE37	299.00	INR	UPI	SUCCESS	2026-11-13 16:41:06.308315+05:30	2026-11-13 16:40:54.72229+05:30
6	11	6	11	EVP-6C4C6E56C576425084135A90C9F0B7D9	MOCK-5CD1E63FCAB34855AEEAFC05EA6B88BD	100.00	INR	UPI	SUCCESS	2026-12-15 23:09:19.48632+05:30	2026-12-15 23:09:07.093153+05:30
7	12	2	8	EVP-A687AE4748854BAB9A3284DE59371D02	MOCK-B9C11F77DD694279B77F8C8665E22E94	799.00	INR	UPI	SUCCESS	2026-12-16 21:44:06.055617+05:30	2026-12-16 21:43:48.756951+05:30
8	2	2	3	EVP-FFCD3F03B6D44176ADA2C971C1CC0043	MOCK-179AA1A384594A9C9748BA8BA462BFEC	999.00	INR	UPI	SUCCESS	2026-12-16 22:55:37.745933+05:30	2026-12-16 22:55:26.392339+05:30
9	13	6	8	EVP-09436F730CB74FD8901092C79187BA81	MOCK-2DFFD65D961D401DBE997C51383321E8	799.00	INR	UPI	SUCCESS	2026-12-16 23:49:35.164786+05:30	2026-12-16 23:49:35.100115+05:30
\.


--
-- TOC entry 5424 (class 0 OID 17727)
-- Dependencies: 239
-- Data for Name: refunds; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.refunds (refund_id, payment_id, registration_id, refund_reference, amount, reason, status, requested_at, processed_at) FROM stdin;
\.


--
-- TOC entry 5436 (class 0 OID 17894)
-- Dependencies: 251
-- Data for Name: registration_field_values; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.registration_field_values (value_id, registration_id, field_id, field_value) FROM stdin;
1	12	7	2026-12-14
2	12	6	Beginner
3	13	7	simple
4	13	6	Intermediate
5	14	14	2
6	14	15	Vegetarian
7	14	16	Family
8	14	25	Baby Bingo
9	14	24	blessings
\.


--
-- TOC entry 5414 (class 0 OID 17549)
-- Dependencies: 229
-- Data for Name: registrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.registrations (registration_id, event_id, participant_id, registration_number, status, registered_at, cancelled_at, total_amount) FROM stdin;
1	2	2	REG-00F2C441	CONFIRMED	2026-10-07 21:27:53.412067+05:30	\N	699.00
4	4	2	EVR-454E8CD0	CONFIRMED	2026-11-11 11:29:57.710282+05:30	\N	0.00
5	5	2	EVR-6729D6EB	CONFIRMED	2026-11-11 11:30:31.436333+05:30	\N	0.00
3	9	2	REG-1DC9A571	CONFIRMED	2026-10-09 11:43:39.171505+05:30	\N	299.00
6	5	4	EVR-46925376	CONFIRMED	2026-11-11 18:13:48.207507+05:30	\N	300.00
8	7	4	EVR-7BB71312	CONFIRMED	2026-11-11 23:48:06.074171+05:30	\N	499.00
9	9	4	EVR-491CDCCA	CONFIRMED	2026-11-13 16:40:51.147237+05:30	\N	299.00
10	4	4	EVR-319B5F33	CONFIRMED	2026-11-13 18:16:07.839376+05:30	\N	0.00
11	11	6	EVR-1F3E8994	CONFIRMED	2026-12-15 23:09:03.612167+05:30	\N	100.00
12	8	2	EVR-1C928F09	CONFIRMED	2026-12-16 21:43:44.944286+05:30	\N	799.00
2	3	2	REG-294D7D78	CONFIRMED	2026-10-08 22:45:54.21798+05:30	\N	999.00
13	8	6	EVR-0E6238CF	CONFIRMED	2026-12-16 23:49:01.515455+05:30	\N	799.00
14	13	2	EVR-45930B09	PENDING_PAYMENT	2026-12-17 10:17:40.158148+05:30	\N	299.00
\.


--
-- TOC entry 5444 (class 0 OID 18028)
-- Dependencies: 259
-- Data for Name: session_speakers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.session_speakers (session_id, speaker_id, speaker_role, display_order, created_at) FROM stdin;
14	2	SPEAKER	1	2026-10-13 09:38:04.982312+05:30
20	7	HOST	1	2026-12-16 21:23:36.497155+05:30
26	7	SPEAKER	1	2026-12-16 22:44:23.11657+05:30
26	4	SPEAKER	2	2026-12-16 22:44:23.11657+05:30
\.


--
-- TOC entry 5442 (class 0 OID 17987)
-- Dependencies: 257
-- Data for Name: speakers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.speakers (speaker_id, full_name, email, phone, job_title, company_name, bio, expertise, profile_image_url, linkedin_url, is_active, created_at, updated_at) FROM stdin;
2	Neha Pandey	n@gmail.com	7834789267	Full Stack Developer	Infotech	I am Neha Pandey a full-stack developer is a software engineer who builds both the front-end (user-facing interface) and back-end (server logic, databases, and APIs) of a web application or website.	ReactJs,NodeJs	data:image/jpeg;base64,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	https://linkedin.com/in/nehapandey	t	2026-10-13 09:36:25.166958+05:30	2026-10-13 09:36:36.952374+05:30
4	Aarav Mehta	aarav.mehta@example.com	+91 90000 10001	Professional Event Host	Celebration Events India	Experienced event host specializing in weddings, engagements, and family celebrations.	Event Hosting, Public Speaking, Wedding Ceremonies	data:image/jpeg;base64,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	https://www.linkedin.com/in/aarav-mehta-demo	t	2026-12-16 20:58:10.119659+05:30	2026-12-16 20:58:10.119659+05:30
5	Priya Shah	priya.shah@example.com	+91 90000 10002	Wedding Consultant	Royal Wedding Planners	Wedding consultant with experience in traditional Indian engagement ceremonies and wedding planning.	Wedding Planning, Engagement Rituals, Event Decoration	data:image/jpeg;base64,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	https://www.linkedin.com/in/priya-shah-demo	t	2026-12-16 20:59:30.99335+05:30	2026-12-16 20:59:30.99335+05:30
6	Dr. Neha Patel	neha.patel@example.com	+91 90000 10003	Maternity Health Educator	MotherCare Wellness Centre	Maternity educator who shares general pregnancy wellness information and motherhood guidance.	Pregnancy Wellness Education, Motherhood Guidance, Nutrition Awareness	data:image/jpeg;base64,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	https://www.linkedin.com/in/neha-patel-demo	t	2026-12-16 21:00:32.158594+05:30	2026-12-16 21:01:02.192433+05:30
7	Kavita Desai	kavita.desai@example.com	+91 90000 10004	Event Anchor	Happy Moments Events	Professional event anchor specializing in baby showers, family functions, and celebrations.	Event Anchoring, Baby Shower Games, Audience Engagement	data:image/jpeg;base64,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	https://www.linkedin.com/in/kavita-desai-demo	t	2026-12-16 21:01:53.364853+05:30	2026-12-16 21:02:18.614076+05:30
\.


--
-- TOC entry 5454 (class 0 OID 18167)
-- Dependencies: 269
-- Data for Name: support_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.support_requests (support_id, user_id, event_id, issue_type, message, status, admin_reply, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5418 (class 0 OID 17617)
-- Dependencies: 233
-- Data for Name: tickets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tickets (ticket_id, registration_id, ticket_number, qr_token, ticket_url, status, issued_at) FROM stdin;
1	1	TKT-793F8AB6CE	46985d7f-809e-4e14-a702-2eaac3699a59	\N	ACTIVE	2026-10-08 21:18:42.351101+05:30
2	4	TKT-29B3F32519	567dd70a-f9fd-492d-b249-6c5167451e6a	\N	ACTIVE	2026-11-11 11:30:02.853118+05:30
3	5	TKT-842E0C4C27	b5752496-d60d-492c-b16a-23e8b4ab1fcc	\N	ACTIVE	2026-11-11 11:30:35.028445+05:30
4	3	TKT-1F2C3A579A2E	e22ab53a-6c31-4824-9068-2c4d1e0cc7e7	\N	ACTIVE	2026-11-11 11:49:40.530179+05:30
5	6	TKT-84D3D51F4B44	abbbb29d-b5a1-4fe9-b065-ff81770f098b	\N	ACTIVE	2026-11-11 18:14:10.6504+05:30
8	8	TKT-5BDA4E9C5DAD	88b3045c-6a7a-4a84-8b6e-5f40d13a6aae	\N	ACTIVE	2026-11-11 23:48:50.454868+05:30
9	9	TKT-A5403D451628	008dae2f-7103-482b-94f9-8a7196f5aabc	\N	ACTIVE	2026-11-13 16:41:06.313323+05:30
10	10	TKT-55FD6D40B6	55bf1fec-d3e3-4ba1-8bfd-a0fdea95b2d9	\N	ACTIVE	2026-11-13 18:16:10.865353+05:30
11	11	TKT-23566C1D6407	593b06a0-d9ad-42ff-839d-6379ec4b89ee	\N	ACTIVE	2026-12-15 23:09:19.507145+05:30
12	12	TKT-9EB1C126FAA7	80bc7a91-9291-4a2d-9fdc-f6e4c31950b5	\N	ACTIVE	2026-12-16 21:44:06.059956+05:30
13	2	TKT-3B8B4D555323	3e521e13-6103-4517-893e-40622fe4b435	\N	ACTIVE	2026-12-16 22:55:37.946442+05:30
14	13	TKT-425710FA0C03	a7684a13-8c6f-411c-bee2-9b4cd1bc4434	\N	ACTIVE	2026-12-16 23:49:35.172134+05:30
\.


--
-- TOC entry 5412 (class 0 OID 17529)
-- Dependencies: 227
-- Data for Name: user_interests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_interests (user_id, category_id, created_at) FROM stdin;
1	1	2026-10-03 10:29:16.92911+05:30
2	1	2026-10-08 14:36:15.103882+05:30
2	2	2026-10-08 14:36:15.103882+05:30
2	3	2026-10-08 14:36:15.103882+05:30
6	10	2026-12-16 22:56:28.892401+05:30
6	2	2026-12-16 22:56:28.892401+05:30
6	3	2026-12-16 22:56:28.892401+05:30
6	5	2026-12-16 22:56:28.892401+05:30
7	2	2026-12-16 22:58:27.098493+05:30
7	3	2026-12-16 22:58:27.098493+05:30
\.


--
-- TOC entry 5405 (class 0 OID 17419)
-- Dependencies: 220
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, full_name, email, password_hash, phone, role, profile_image_url, is_active, created_at, updated_at) FROM stdin;
1	Dhruvi	dhruvi@example.com	$2b$12$Er4oeUTqkhQvReuA.poabe1xEAALYL/eNHsWwXA1oHqvQUMgOzLwy	5840386957	ORGANIZER	\N	t	2026-09-19 22:01:52.141559+05:30	2026-09-19 22:01:52.141559+05:30
2	Dhruvi Bhaliya	d@gmail.com	$2b$12$Y1DMMV6sG3x2wXCG.pDHpuvAVuXONp6Muy5v6sOwGAKR69t9/FS7a	+919879562397	ATTENDEE	\N	t	2026-10-02 14:24:01.700215+05:30	2026-10-02 14:24:01.700215+05:30
4	Panth	p@gmail.com	$2b$12$/FGa6Q9Vpx/i8YivysmPoue96X.Xrc.dQ6P3j8Uu3EJJXkCaz4Aum	+916789236789	ATTENDEE	\N	t	2026-11-11 13:55:23.492578+05:30	2026-11-11 13:55:23.492578+05:30
6	arya	arya@gmail.com	$2b$12$c8vkdOUgeajIQHF5mWOdae9w2ND2NzzjB6LKFMNPKdAmY4Zi1T1hy	+916789347896	ATTENDEE	\N	t	2026-12-15 23:08:24.80565+05:30	2026-12-15 23:08:24.80565+05:30
5	Ashok Bhaliya	ashok@eventora.com	$2b$12$enHN6Jku3U1S6hXTbVdtOOA/IIQ4y2.02O3eWETvh7gF1K58SmAS.	+919857207956	ORGANIZER	/uploads/profile_images/user_5_41fa6ac95783433e89124fb030ce1497.jpg	t	2026-12-15 23:03:43.716173+05:30	2026-12-16 22:32:03.875305+05:30
3	Khushi Bhaliya	k@eventora.com	$2b$12$pZxAm9z/tQG/5KQtoQkGK.a0p3hU4.iFXRAXLUAYUl4T95PZSM27C	+917397012965	ORGANIZER	/uploads/profile_images/user_3_6813e66f8b7e4950a80dc8576db5de6d.jpg	t	2026-10-02 14:27:02.797297+05:30	2026-12-16 22:32:33.16202+05:30
7	yash Patil	yash@gmail.com	$2b$12$kMsHgdePfaLxSel2Uost0eLTNEggJEpJfN8Zp0CB/u9585c5zQeFm	+915678923567	ATTENDEE	\N	t	2026-12-16 22:58:10.78789+05:30	2026-12-16 22:58:10.78789+05:30
\.


--
-- TOC entry 5416 (class 0 OID 17582)
-- Dependencies: 231
-- Data for Name: waitlist_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.waitlist_entries (waitlist_id, event_id, participant_id, registration_id, "position", status, joined_at, promoted_at) FROM stdin;
1	7	4	8	1	PROMOTED	2026-11-11 23:43:13.156384+05:30	2026-11-11 23:47:11.447921+05:30
3	9	4	9	1	PROMOTED	2026-11-13 16:39:30.088527+05:30	2026-11-13 16:40:30.695055+05:30
4	7	2	\N	1	WAITING	2026-11-13 18:21:32.597723+05:30	\N
5	8	4	\N	1	CANCELLED	2026-12-16 21:48:59.451934+05:30	\N
6	3	6	\N	1	WAITING	2026-12-16 22:56:33.964619+05:30	\N
7	2	7	\N	1	WAITING	2026-12-16 22:59:11.674355+05:30	\N
8	2	4	\N	2	WAITING	2026-12-16 22:59:40.142658+05:30	\N
\.


--
-- TOC entry 5483 (class 0 OID 0)
-- Dependencies: 246
-- Name: activity_logs_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.activity_logs_log_id_seq', 229, true);


--
-- TOC entry 5484 (class 0 OID 0)
-- Dependencies: 234
-- Name: attendance_attendance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.attendance_attendance_id_seq', 7, true);


--
-- TOC entry 5485 (class 0 OID 0)
-- Dependencies: 221
-- Name: categories_category_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_category_id_seq', 12, true);


--
-- TOC entry 5486 (class 0 OID 0)
-- Dependencies: 266
-- Name: contact_messages_contact_message_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.contact_messages_contact_message_id_seq', 7, true);


--
-- TOC entry 5487 (class 0 OID 0)
-- Dependencies: 244
-- Name: event_announcements_announcement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_announcements_announcement_id_seq', 4, true);


--
-- TOC entry 5488 (class 0 OID 0)
-- Dependencies: 261
-- Name: event_check_in_codes_code_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_check_in_codes_code_id_seq', 50, true);


--
-- TOC entry 5489 (class 0 OID 0)
-- Dependencies: 248
-- Name: event_custom_fields_field_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_custom_fields_field_id_seq', 37, true);


--
-- TOC entry 5490 (class 0 OID 0)
-- Dependencies: 252
-- Name: event_food_menu_menu_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_food_menu_menu_id_seq', 28, true);


--
-- TOC entry 5491 (class 0 OID 0)
-- Dependencies: 225
-- Name: event_images_image_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_images_image_id_seq', 12, true);


--
-- TOC entry 5492 (class 0 OID 0)
-- Dependencies: 254
-- Name: event_sessions_session_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_sessions_session_id_seq', 59, true);


--
-- TOC entry 5493 (class 0 OID 0)
-- Dependencies: 264
-- Name: event_views_view_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_views_view_id_seq', 17, true);


--
-- TOC entry 5494 (class 0 OID 0)
-- Dependencies: 223
-- Name: events_event_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.events_event_id_seq', 13, true);


--
-- TOC entry 5495 (class 0 OID 0)
-- Dependencies: 242
-- Name: feedback_feedback_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.feedback_feedback_id_seq', 3, true);


--
-- TOC entry 5496 (class 0 OID 0)
-- Dependencies: 240
-- Name: notifications_notification_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_notification_id_seq', 54, true);


--
-- TOC entry 5497 (class 0 OID 0)
-- Dependencies: 236
-- Name: payments_payment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payments_payment_id_seq', 9, true);


--
-- TOC entry 5498 (class 0 OID 0)
-- Dependencies: 238
-- Name: refunds_refund_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.refunds_refund_id_seq', 2, true);


--
-- TOC entry 5499 (class 0 OID 0)
-- Dependencies: 250
-- Name: registration_field_values_value_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.registration_field_values_value_id_seq', 9, true);


--
-- TOC entry 5500 (class 0 OID 0)
-- Dependencies: 228
-- Name: registrations_registration_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.registrations_registration_id_seq', 14, true);


--
-- TOC entry 5501 (class 0 OID 0)
-- Dependencies: 256
-- Name: speakers_speaker_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.speakers_speaker_id_seq', 7, true);


--
-- TOC entry 5502 (class 0 OID 0)
-- Dependencies: 268
-- Name: support_requests_support_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.support_requests_support_id_seq', 1, false);


--
-- TOC entry 5503 (class 0 OID 0)
-- Dependencies: 232
-- Name: tickets_ticket_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tickets_ticket_id_seq', 14, true);


--
-- TOC entry 5504 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_user_id_seq', 7, true);


--
-- TOC entry 5505 (class 0 OID 0)
-- Dependencies: 230
-- Name: waitlist_entries_waitlist_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.waitlist_entries_waitlist_id_seq', 8, true);


--
-- TOC entry 5173 (class 2606 OID 17856)
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (log_id);


--
-- TOC entry 5145 (class 2606 OID 17662)
-- Name: attendance attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_pkey PRIMARY KEY (attendance_id);


--
-- TOC entry 5147 (class 2606 OID 17664)
-- Name: attendance attendance_ticket_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_ticket_id_key UNIQUE (ticket_id);


--
-- TOC entry 5108 (class 2606 OID 17459)
-- Name: categories categories_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);


--
-- TOC entry 5110 (class 2606 OID 17457)
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (category_id);


--
-- TOC entry 5210 (class 2606 OID 18165)
-- Name: contact_messages contact_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contact_messages
    ADD CONSTRAINT contact_messages_pkey PRIMARY KEY (contact_message_id);


--
-- TOC entry 5171 (class 2606 OID 17831)
-- Name: event_announcements event_announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_announcements
    ADD CONSTRAINT event_announcements_pkey PRIMARY KEY (announcement_id);


--
-- TOC entry 5204 (class 2606 OID 18094)
-- Name: event_attendance_cutoffs event_attendance_cutoffs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance_cutoffs
    ADD CONSTRAINT event_attendance_cutoffs_pkey PRIMARY KEY (event_id);


--
-- TOC entry 5197 (class 2606 OID 18061)
-- Name: event_attendance_settings event_attendance_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance_settings
    ADD CONSTRAINT event_attendance_settings_pkey PRIMARY KEY (event_id);


--
-- TOC entry 5199 (class 2606 OID 18079)
-- Name: event_check_in_codes event_check_in_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_check_in_codes
    ADD CONSTRAINT event_check_in_codes_pkey PRIMARY KEY (code_id);


--
-- TOC entry 5201 (class 2606 OID 18081)
-- Name: event_check_in_codes event_check_in_codes_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_check_in_codes
    ADD CONSTRAINT event_check_in_codes_token_key UNIQUE (token);


--
-- TOC entry 5177 (class 2606 OID 17887)
-- Name: event_custom_fields event_custom_fields_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_custom_fields
    ADD CONSTRAINT event_custom_fields_pkey PRIMARY KEY (field_id);


--
-- TOC entry 5185 (class 2606 OID 17950)
-- Name: event_food_menu event_food_menu_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_food_menu
    ADD CONSTRAINT event_food_menu_pkey PRIMARY KEY (menu_id);


--
-- TOC entry 5118 (class 2606 OID 17523)
-- Name: event_images event_images_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_images
    ADD CONSTRAINT event_images_pkey PRIMARY KEY (image_id);


--
-- TOC entry 5187 (class 2606 OID 17978)
-- Name: event_sessions event_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_sessions
    ADD CONSTRAINT event_sessions_pkey PRIMARY KEY (session_id);


--
-- TOC entry 5193 (class 2606 OID 18017)
-- Name: event_speakers event_speakers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_speakers
    ADD CONSTRAINT event_speakers_pkey PRIMARY KEY (event_id, speaker_id);


--
-- TOC entry 5206 (class 2606 OID 18117)
-- Name: event_views event_views_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_views
    ADD CONSTRAINT event_views_pkey PRIMARY KEY (view_id);


--
-- TOC entry 5112 (class 2606 OID 17496)
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (event_id);


--
-- TOC entry 5166 (class 2606 OID 17803)
-- Name: feedback feedback_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.feedback
    ADD CONSTRAINT feedback_pkey PRIMARY KEY (feedback_id);


--
-- TOC entry 5164 (class 2606 OID 17775)
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (notification_id);


--
-- TOC entry 5152 (class 2606 OID 17710)
-- Name: payments payments_gateway_transaction_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_gateway_transaction_id_key UNIQUE (gateway_transaction_id);


--
-- TOC entry 5154 (class 2606 OID 17708)
-- Name: payments payments_payment_reference_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_payment_reference_key UNIQUE (payment_reference);


--
-- TOC entry 5156 (class 2606 OID 17706)
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (payment_id);


--
-- TOC entry 5158 (class 2606 OID 17744)
-- Name: refunds refunds_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_pkey PRIMARY KEY (refund_id);


--
-- TOC entry 5160 (class 2606 OID 17746)
-- Name: refunds refunds_refund_reference_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT refunds_refund_reference_key UNIQUE (refund_reference);


--
-- TOC entry 5181 (class 2606 OID 17905)
-- Name: registration_field_values registration_field_values_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_field_values
    ADD CONSTRAINT registration_field_values_pkey PRIMARY KEY (value_id);


--
-- TOC entry 5125 (class 2606 OID 17566)
-- Name: registrations registrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT registrations_pkey PRIMARY KEY (registration_id);


--
-- TOC entry 5127 (class 2606 OID 17568)
-- Name: registrations registrations_registration_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT registrations_registration_number_key UNIQUE (registration_number);


--
-- TOC entry 5195 (class 2606 OID 18042)
-- Name: session_speakers session_speakers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.session_speakers
    ADD CONSTRAINT session_speakers_pkey PRIMARY KEY (session_id, speaker_id);


--
-- TOC entry 5191 (class 2606 OID 18002)
-- Name: speakers speakers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.speakers
    ADD CONSTRAINT speakers_pkey PRIMARY KEY (speaker_id);


--
-- TOC entry 5212 (class 2606 OID 18182)
-- Name: support_requests support_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_requests
    ADD CONSTRAINT support_requests_pkey PRIMARY KEY (support_id);


--
-- TOC entry 5137 (class 2606 OID 17634)
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (ticket_id);


--
-- TOC entry 5139 (class 2606 OID 17640)
-- Name: tickets tickets_qr_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_qr_token_key UNIQUE (qr_token);


--
-- TOC entry 5141 (class 2606 OID 17636)
-- Name: tickets tickets_registration_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_registration_id_key UNIQUE (registration_id);


--
-- TOC entry 5143 (class 2606 OID 17638)
-- Name: tickets tickets_ticket_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_ticket_number_key UNIQUE (ticket_number);


--
-- TOC entry 5189 (class 2606 OID 17980)
-- Name: event_sessions uq_event_session_order; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_sessions
    ADD CONSTRAINT uq_event_session_order UNIQUE (event_id, display_order);


--
-- TOC entry 5208 (class 2606 OID 18119)
-- Name: event_views uq_event_views_event_user; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_views
    ADD CONSTRAINT uq_event_views_event_user UNIQUE (event_id, user_id);


--
-- TOC entry 5169 (class 2606 OID 17805)
-- Name: feedback uq_feedback_event_participant; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.feedback
    ADD CONSTRAINT uq_feedback_event_participant UNIQUE (event_id, participant_id);


--
-- TOC entry 5183 (class 2606 OID 17907)
-- Name: registration_field_values uq_registration_field_value; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_field_values
    ADD CONSTRAINT uq_registration_field_value UNIQUE (registration_id, field_id);


--
-- TOC entry 5129 (class 2606 OID 17570)
-- Name: registrations uq_registrations_event_participant; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT uq_registrations_event_participant UNIQUE (event_id, participant_id);


--
-- TOC entry 5133 (class 2606 OID 17599)
-- Name: waitlist_entries uq_waitlist_event_participant; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.waitlist_entries
    ADD CONSTRAINT uq_waitlist_event_participant UNIQUE (event_id, participant_id);


--
-- TOC entry 5120 (class 2606 OID 17537)
-- Name: user_interests user_interests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_interests
    ADD CONSTRAINT user_interests_pkey PRIMARY KEY (user_id, category_id);


--
-- TOC entry 5102 (class 2606 OID 17440)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 5104 (class 2606 OID 17442)
-- Name: users users_phone_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_phone_key UNIQUE (phone);


--
-- TOC entry 5106 (class 2606 OID 17438)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 5135 (class 2606 OID 17597)
-- Name: waitlist_entries waitlist_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.waitlist_entries
    ADD CONSTRAINT waitlist_entries_pkey PRIMARY KEY (waitlist_id);


--
-- TOC entry 5174 (class 1259 OID 17934)
-- Name: idx_activity_logs_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_activity_logs_event_id ON public.activity_logs USING btree (event_id);


--
-- TOC entry 5175 (class 1259 OID 17933)
-- Name: idx_activity_logs_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_activity_logs_user_id ON public.activity_logs USING btree (user_id);


--
-- TOC entry 5148 (class 1259 OID 17929)
-- Name: idx_attendance_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_event_id ON public.attendance USING btree (event_id);


--
-- TOC entry 5178 (class 1259 OID 17935)
-- Name: idx_custom_fields_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_custom_fields_event_id ON public.event_custom_fields USING btree (event_id);


--
-- TOC entry 5113 (class 1259 OID 17919)
-- Name: idx_events_category_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_category_id ON public.events USING btree (category_id);


--
-- TOC entry 5114 (class 1259 OID 17918)
-- Name: idx_events_organizer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_organizer_id ON public.events USING btree (organizer_id);


--
-- TOC entry 5115 (class 1259 OID 17921)
-- Name: idx_events_start_datetime; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_start_datetime ON public.events USING btree (start_datetime);


--
-- TOC entry 5116 (class 1259 OID 17920)
-- Name: idx_events_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_status ON public.events USING btree (status);


--
-- TOC entry 5167 (class 1259 OID 17932)
-- Name: idx_feedback_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_feedback_event_id ON public.feedback USING btree (event_id);


--
-- TOC entry 5161 (class 1259 OID 17931)
-- Name: idx_notifications_is_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_is_read ON public.notifications USING btree (is_read);


--
-- TOC entry 5162 (class 1259 OID 17930)
-- Name: idx_notifications_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);


--
-- TOC entry 5149 (class 1259 OID 17927)
-- Name: idx_payments_registration_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payments_registration_id ON public.payments USING btree (registration_id);


--
-- TOC entry 5150 (class 1259 OID 17928)
-- Name: idx_payments_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payments_status ON public.payments USING btree (status);


--
-- TOC entry 5179 (class 1259 OID 17936)
-- Name: idx_registration_values_registration_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_registration_values_registration_id ON public.registration_field_values USING btree (registration_id);


--
-- TOC entry 5121 (class 1259 OID 17922)
-- Name: idx_registrations_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_registrations_event_id ON public.registrations USING btree (event_id);


--
-- TOC entry 5122 (class 1259 OID 17923)
-- Name: idx_registrations_participant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_registrations_participant_id ON public.registrations USING btree (participant_id);


--
-- TOC entry 5123 (class 1259 OID 17924)
-- Name: idx_registrations_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_registrations_status ON public.registrations USING btree (status);


--
-- TOC entry 5130 (class 1259 OID 17925)
-- Name: idx_waitlist_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_waitlist_event_id ON public.waitlist_entries USING btree (event_id);


--
-- TOC entry 5131 (class 1259 OID 17926)
-- Name: idx_waitlist_position; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_waitlist_position ON public.waitlist_entries USING btree (event_id, "position");


--
-- TOC entry 5202 (class 1259 OID 18087)
-- Name: ix_event_check_in_codes_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_event_check_in_codes_event_id ON public.event_check_in_codes USING btree (event_id);


--
-- TOC entry 5252 (class 2606 OID 18095)
-- Name: event_attendance_cutoffs event_attendance_cutoffs_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance_cutoffs
    ADD CONSTRAINT event_attendance_cutoffs_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON DELETE CASCADE;


--
-- TOC entry 5250 (class 2606 OID 18062)
-- Name: event_attendance_settings event_attendance_settings_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance_settings
    ADD CONSTRAINT event_attendance_settings_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON DELETE CASCADE;


--
-- TOC entry 5251 (class 2606 OID 18082)
-- Name: event_check_in_codes event_check_in_codes_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_check_in_codes
    ADD CONSTRAINT event_check_in_codes_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON DELETE CASCADE;


--
-- TOC entry 5246 (class 2606 OID 18018)
-- Name: event_speakers event_speakers_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_speakers
    ADD CONSTRAINT event_speakers_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON DELETE CASCADE;


--
-- TOC entry 5247 (class 2606 OID 18023)
-- Name: event_speakers event_speakers_speaker_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_speakers
    ADD CONSTRAINT event_speakers_speaker_id_fkey FOREIGN KEY (speaker_id) REFERENCES public.speakers(speaker_id) ON DELETE RESTRICT;


--
-- TOC entry 5253 (class 2606 OID 18120)
-- Name: event_views event_views_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_views
    ADD CONSTRAINT event_views_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON DELETE CASCADE;


--
-- TOC entry 5254 (class 2606 OID 18125)
-- Name: event_views event_views_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_views
    ADD CONSTRAINT event_views_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- TOC entry 5239 (class 2606 OID 17862)
-- Name: activity_logs fk_activity_logs_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT fk_activity_logs_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5240 (class 2606 OID 17857)
-- Name: activity_logs fk_activity_logs_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT fk_activity_logs_user FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5237 (class 2606 OID 17832)
-- Name: event_announcements fk_announcements_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_announcements
    ADD CONSTRAINT fk_announcements_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5238 (class 2606 OID 17837)
-- Name: event_announcements fk_announcements_organizer; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_announcements
    ADD CONSTRAINT fk_announcements_organizer FOREIGN KEY (organizer_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5224 (class 2606 OID 17680)
-- Name: attendance fk_attendance_checked_in_by; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT fk_attendance_checked_in_by FOREIGN KEY (checked_in_by) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5225 (class 2606 OID 17670)
-- Name: attendance fk_attendance_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT fk_attendance_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5226 (class 2606 OID 17675)
-- Name: attendance fk_attendance_participant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT fk_attendance_participant FOREIGN KEY (participant_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5227 (class 2606 OID 17665)
-- Name: attendance fk_attendance_ticket; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT fk_attendance_ticket FOREIGN KEY (ticket_id) REFERENCES public.tickets(ticket_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5241 (class 2606 OID 17888)
-- Name: event_custom_fields fk_custom_fields_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_custom_fields
    ADD CONSTRAINT fk_custom_fields_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5244 (class 2606 OID 17951)
-- Name: event_food_menu fk_event_food; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_food_menu
    ADD CONSTRAINT fk_event_food FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON DELETE CASCADE;


--
-- TOC entry 5215 (class 2606 OID 17524)
-- Name: event_images fk_event_images_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_images
    ADD CONSTRAINT fk_event_images_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5245 (class 2606 OID 17981)
-- Name: event_sessions fk_event_sessions_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_sessions
    ADD CONSTRAINT fk_event_sessions_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5213 (class 2606 OID 17502)
-- Name: events fk_events_category; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT fk_events_category FOREIGN KEY (category_id) REFERENCES public.categories(category_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5214 (class 2606 OID 17497)
-- Name: events fk_events_organizer; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT fk_events_organizer FOREIGN KEY (organizer_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5235 (class 2606 OID 17806)
-- Name: feedback fk_feedback_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.feedback
    ADD CONSTRAINT fk_feedback_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5236 (class 2606 OID 17811)
-- Name: feedback fk_feedback_participant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.feedback
    ADD CONSTRAINT fk_feedback_participant FOREIGN KEY (participant_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5233 (class 2606 OID 17781)
-- Name: notifications fk_notifications_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notifications_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5234 (class 2606 OID 17776)
-- Name: notifications fk_notifications_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5228 (class 2606 OID 17721)
-- Name: payments fk_payments_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payments_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5229 (class 2606 OID 17716)
-- Name: payments fk_payments_participant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payments_participant FOREIGN KEY (participant_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5230 (class 2606 OID 17711)
-- Name: payments fk_payments_registration; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk_payments_registration FOREIGN KEY (registration_id) REFERENCES public.registrations(registration_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5231 (class 2606 OID 17747)
-- Name: refunds fk_refunds_payment; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT fk_refunds_payment FOREIGN KEY (payment_id) REFERENCES public.payments(payment_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5232 (class 2606 OID 17752)
-- Name: refunds fk_refunds_registration; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refunds
    ADD CONSTRAINT fk_refunds_registration FOREIGN KEY (registration_id) REFERENCES public.registrations(registration_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5242 (class 2606 OID 17913)
-- Name: registration_field_values fk_registration_values_field; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_field_values
    ADD CONSTRAINT fk_registration_values_field FOREIGN KEY (field_id) REFERENCES public.event_custom_fields(field_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5243 (class 2606 OID 17908)
-- Name: registration_field_values fk_registration_values_registration; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration_field_values
    ADD CONSTRAINT fk_registration_values_registration FOREIGN KEY (registration_id) REFERENCES public.registrations(registration_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5218 (class 2606 OID 17571)
-- Name: registrations fk_registrations_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT fk_registrations_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5219 (class 2606 OID 17576)
-- Name: registrations fk_registrations_participant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT fk_registrations_participant FOREIGN KEY (participant_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5255 (class 2606 OID 18188)
-- Name: support_requests fk_support_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_requests
    ADD CONSTRAINT fk_support_event FOREIGN KEY (event_id) REFERENCES public.events(event_id);


--
-- TOC entry 5256 (class 2606 OID 18183)
-- Name: support_requests fk_support_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_requests
    ADD CONSTRAINT fk_support_user FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- TOC entry 5223 (class 2606 OID 17641)
-- Name: tickets fk_tickets_registration; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT fk_tickets_registration FOREIGN KEY (registration_id) REFERENCES public.registrations(registration_id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5216 (class 2606 OID 17543)
-- Name: user_interests fk_user_interests_category; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_interests
    ADD CONSTRAINT fk_user_interests_category FOREIGN KEY (category_id) REFERENCES public.categories(category_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5217 (class 2606 OID 17538)
-- Name: user_interests fk_user_interests_user; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_interests
    ADD CONSTRAINT fk_user_interests_user FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5220 (class 2606 OID 17600)
-- Name: waitlist_entries fk_waitlist_event; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.waitlist_entries
    ADD CONSTRAINT fk_waitlist_event FOREIGN KEY (event_id) REFERENCES public.events(event_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5221 (class 2606 OID 17605)
-- Name: waitlist_entries fk_waitlist_participant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.waitlist_entries
    ADD CONSTRAINT fk_waitlist_participant FOREIGN KEY (participant_id) REFERENCES public.users(user_id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5222 (class 2606 OID 17610)
-- Name: waitlist_entries fk_waitlist_registration; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.waitlist_entries
    ADD CONSTRAINT fk_waitlist_registration FOREIGN KEY (registration_id) REFERENCES public.registrations(registration_id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5248 (class 2606 OID 18043)
-- Name: session_speakers session_speakers_session_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.session_speakers
    ADD CONSTRAINT session_speakers_session_id_fkey FOREIGN KEY (session_id) REFERENCES public.event_sessions(session_id) ON DELETE CASCADE;


--
-- TOC entry 5249 (class 2606 OID 18048)
-- Name: session_speakers session_speakers_speaker_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.session_speakers
    ADD CONSTRAINT session_speakers_speaker_id_fkey FOREIGN KEY (speaker_id) REFERENCES public.speakers(speaker_id) ON DELETE RESTRICT;


-- Completed on 2026-12-18 12:16:57

--
-- PostgreSQL database dump complete
--

\unrestrict n1IyS0KicTQhbqbhEr1EzTEKzLhROibkW8H16dXFfoQeXsfbBTD75csnlyV1nJ5

