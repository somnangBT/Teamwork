<template>
	<Dialog v-model:visible="localVisible" :maximizable="maximizable" :modal="modal" :closable="showCloseButton"
		:appendTo="appendToResolved" :style="{ width: dialogWidth, maxWidth: '94vw' }"
		:breakpoints="{ '960px': '75vw', '640px': '94vw' }"
		:contentClass="contentClass" :contentStyle="contentStyle" @hide="onHide">

		<template #header>
			<div v-if="$slots.title || title">
				<h5 class="modal-title">
					<slot name="title">{{ title }}</slot>
				</h5>
			</div>
		</template>

		<div class="modal-body">
			<slot></slot>
		</div>

		<template #footer v-if="$slots.footer">
			<slot name="footer"></slot>
		</template>

	</Dialog>
</template>

<script setup>
import { ref, computed } from 'vue';
import Dialog from 'primevue/dialog';

const props = defineProps({
	modelValue: {
		type: Boolean,
		default: false
	},
	modal: {
		type: Boolean,
		default: true
	},
	maximizable: {
		type: Boolean,
		default: false
	},
	title: {
		type: String,
		default: ''
	},
	staticBackdrop: {
		type: Boolean,
		default: true
	},
	centered: {
		type: Boolean,
		default: true
	},
	size: {
		type: String,
		default: 'md'
	},
	showCloseButton: {
		type: Boolean,
		default: true
	},
	contentClass: {
		type: String,
		default: ''
	},
	contentStyle: {
		type: [String, Object],
		default: ''
	}
});

const emit = defineEmits(['update:modelValue', 'close']);

const appendToResolved = ref(props.staticBackdrop ? document.body : document.body);

const localVisible = computed({
	get: () => props.modelValue,
	set: (v) => emit('update:modelValue', v)
});

const dialogWidth = computed(() => {
	switch (props.size) {
		case 'sm':
			return 'min(94vw, 420px)';
		case 'lg':
			return 'min(94vw, 900px)';
		case 'xl':
			return 'min(96vw, 1100px)';
		default:
			return 'min(94vw, 680px)';
	}
});

function onHide() {
	emit('update:modelValue', false);
	emit('close');
}
</script>

<style>
/* Responsive BaseModal sizing */
.p-dialog {
	max-width: 95vw !important;
	margin: 0 auto !important;
}

@media (max-width: 640px) {
	.p-dialog {
		width: 94vw !important;
		max-width: 94vw !important;
		margin: 0.5rem auto !important;
	}
	.p-dialog .p-dialog-header {
		padding: 1rem 1rem 0.5rem 1rem !important;
	}
	.p-dialog .p-dialog-content {
		padding: 0.75rem 1rem 1rem 1rem !important;
	}
	.p-dialog .modal-title {
		font-size: 1.15rem !important;
	}
}

/* PrimeVue Modal Close Button Rotation Motion (រង្វិលលើសញ្ញា X) */
.p-dialog-header-close,
.p-dialog-close-button,
.p-dialog-header-action {
	transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease !important;
	border-radius: 50% !important;
}

.p-dialog-header-close svg,
.p-dialog-header-close .p-icon,
.p-dialog-header-close .p-dialog-header-close-icon,
.p-dialog-close-button svg,
.p-dialog-close-button .p-icon,
.p-dialog-close-button-icon {
	transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
	transform-origin: center center;
	display: inline-block;
}

.p-dialog-header-close:hover,
.p-dialog-close-button:hover,
.p-dialog-header-action:hover {
	transform: scale(1.08) !important;
	background-color: var(--primary-color-soft, rgba(234, 122, 56, 0.12)) !important;
	color: var(--primary-color, #EA7A38) !important;
}

.p-dialog-header-close:hover svg,
.p-dialog-header-close:hover .p-icon,
.p-dialog-header-close:hover .p-dialog-header-close-icon,
.p-dialog-close-button:hover svg,
.p-dialog-close-button:hover .p-icon,
.p-dialog-close-button:hover .p-dialog-close-button-icon {
	transform: rotate(90deg) scale(1.15) !important;
}
</style>
