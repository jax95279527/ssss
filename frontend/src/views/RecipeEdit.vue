<template>
  <div class="recipe-edit">
    <div class="container">
      <el-card>
        <template #header>
          <div class="card-header">
            <h2>{{ isEdit ? '编辑菜谱' : '发布菜谱' }}</h2>
          </div>
        </template>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="100px"
          @submit.prevent="handleSubmit"
        >
          <el-form-item label="菜谱标题" prop="title">
            <el-input v-model="form.title" placeholder="请输入菜谱标题" />
          </el-form-item>

          <el-form-item label="菜谱图片" prop="image">
            <el-upload
              class="image-uploader"
              :action="uploadUrl"
              :headers="uploadHeaders"
              :show-file-list="false"
              :on-success="handleImageSuccess"
              :before-upload="beforeImageUpload"
            >
              <el-image v-if="form.image" :src="form.image" fit="cover" class="uploaded-image" />
              <el-icon v-else class="uploader-icon"><Plus /></el-icon>
            </el-upload>
            <div class="upload-tip">支持 JPG、PNG 格式,不超过 5MB</div>
          </el-form-item>

          <el-form-item label="分类" prop="category">
            <el-select v-model="form.category" placeholder="请选择分类">
              <el-option label="家常菜" value="家常菜"></el-option>
              <el-option label="川菜" value="川菜"></el-option>
              <el-option label="海鲜" value="海鲜"></el-option>
              <el-option label="素菜" value="素菜"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="烹饪时间" prop="time">
            <el-input-number v-model="form.time" :min="1" :max="600" />
            <span style="margin-left: 8px">分钟</span>
          </el-form-item>

          <el-form-item label="难度" prop="difficulty">
            <el-radio-group v-model="form.difficulty">
              <el-radio label="简单">简单</el-radio>
              <el-radio label="中等">中等</el-radio>
              <el-radio label="困难">困难</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="食材列表" prop="ingredients">
            <div class="ingredients-input">
              <div
                v-for="(item, index) in form.ingredients"
                :key="index"
                class="ingredient-row"
              >
                <el-input v-model="form.ingredients[index]" placeholder="食材名称和用量">
                  <template #append>
                    <el-button
                      :icon="Delete"
                      @click="removeIngredient(index)"
                      :disabled="form.ingredients.length <= 1"
                    />
                  </template>
                </el-input>
              </div>
              <el-button
                :icon="Plus"
                @click="addIngredient"
                style="margin-top: 8px"
              >
                添加食材
              </el-button>
            </div>
          </el-form-item>

          <el-form-item label="制作步骤" prop="steps">
            <div class="steps-input">
              <div v-for="(step, index) in form.steps" :key="index" class="step-row">
                <div class="step-number">{{ index + 1 }}</div>
                <el-input
                  v-model="form.steps[index]"
                  type="textarea"
                  :rows="3"
                  placeholder="详细描述制作步骤"
                >
                  <template #append>
                    <el-button
                      :icon="Delete"
                      @click="removeStep(index)"
                      :disabled="form.steps.length <= 1"
                    />
                  </template>
                </el-input>
              </div>
              <el-button
                :icon="Plus"
                @click="addStep"
                style="margin-top: 8px"
              >
                添加步骤
              </el-button>
            </div>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">
              {{ isEdit ? '更新菜谱' : '发布菜谱' }}
            </el-button>
            <el-button @click="$router.go(-1)">取消</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadProps } from 'element-plus'
import { createRecipe, updateRecipe, getRecipeDetail } from '@/api/recipe'

const route = useRoute()
const router = useRouter()

const formRef = ref<FormInstance>()
const submitting = ref(false)
const isEdit = computed(() => !!route.params.id)

const form = reactive({
  title: '',
  image: '',
  category: '',
  time: 30,
  difficulty: '中等',
  ingredients: [''],
  steps: ['']
})

const uploadUrl = computed(() => {
  return isEdit.value ? `/api/recipes/${route.params.id}` : '/api/recipes'
})

const uploadHeaders = computed(() => {
  return {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
})

const rules: FormRules = {
  title: [{ required: true, message: '请输入菜谱标题', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  time: [{ required: true, message: '请输入烹饪时间', trigger: 'blur' }],
  difficulty: [{ required: true, message: '请选择难度', trigger: 'change' }]
}

const addIngredient = () => {
  form.ingredients.push('')
}

const removeIngredient = (index: number) => {
  if (form.ingredients.length > 1) {
    form.ingredients.splice(index, 1)
  }
}

const addStep = () => {
  form.steps.push('')
}

const removeStep = (index: number) => {
  if (form.steps.length > 1) {
    form.steps.splice(index, 1)
  }
}

const beforeImageUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(rawFile.type)) {
    ElMessage.error('只能上传 JPG、PNG、GIF、WEBP 格式的图片!')
    return false
  } else if (rawFile.size / 1024 / 1024 > 5) {
    ElMessage.error('图片大小不能超过 5MB!')
    return false
  }
  return true
}

const handleImageSuccess: UploadProps['onSuccess'] = (response) => {
  form.image = response.image
  ElMessage.success('图片上传成功')
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const formData = new FormData()
      formData.append('title', form.title)
      formData.append('category', form.category)
      formData.append('time', form.time.toString())
      formData.append('difficulty', form.difficulty)
      formData.append('ingredients', JSON.stringify(form.ingredients.filter(i => i.trim())))
      formData.append('steps', JSON.stringify(form.steps.filter(s => s.trim())))

      if (form.image && !form.image.startsWith('http')) {
        // 如果是新上传的本地图片
        const response = await fetch(form.image)
        const blob = await response.blob()
        formData.append('image', blob, 'image.jpg')
      }

      if (isEdit.value) {
        await updateRecipe(route.params.id as string, formData)
        ElMessage.success('更新成功')
      } else {
        await createRecipe(formData)
        ElMessage.success('发布成功')
      }

      router.push('/home')
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('提交失败,请重试')
    } finally {
      submitting.value = false
    }
  })
}

const loadRecipe = async () => {
  try {
    const data = await getRecipeDetail(route.params.id as string)
    form.title = data.title
    form.image = data.image || ''
    form.category = data.category
    form.time = data.time
    form.difficulty = data.difficulty

    try {
      form.ingredients = JSON.parse(data.ingredients)
      form.steps = JSON.parse(data.steps)
    } catch {
      form.ingredients = ['']
      form.steps = ['']
    }
  } catch (error) {
    console.error('加载菜谱失败:', error)
    ElMessage.error('加载菜谱失败')
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadRecipe()
  }
})
</script>

<style scoped lang="scss">
.recipe-edit {
  .card-header {
    h2 {
      margin: 0;
      font-size: 24px;
      color: #333;
    }
  }

  .image-uploader {
    :deep(.el-upload) {
      width: 300px;
      height: 200px;
      border: 1px dashed #d9d9d9;
      border-radius: 8px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: border-color 0.3s;

      &:hover {
        border-color: #ff6b6b;
      }
    }

    .uploaded-image {
      width: 100%;
      height: 100%;
      display: block;
    }

    .uploader-icon {
      font-size: 28px;
      color: #8c939d;
      width: 300px;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .upload-tip {
    font-size: 12px;
    color: #999;
    margin-top: 4px;
  }

  .ingredients-input {
    .ingredient-row {
      margin-bottom: 8px;
    }
  }

  .steps-input {
    .step-row {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;

      .step-number {
        flex-shrink: 0;
        width: 32px;
        height: 32px;
        background: #ff6b6b;
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
      }
    }
  }
}
</style>
